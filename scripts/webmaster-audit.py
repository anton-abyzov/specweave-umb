#!/usr/bin/env python3
"""Live check of the things search-engine webmaster alerts complain about.

    python3 scripts/webmaster-audit.py                  audit the default sites
    python3 scripts/webmaster-audit.py https://x.dev    audit one site
    python3 scripts/webmaster-audit.py --sample 12      pages per sitemap section

For each site: one host form (http and www redirect to it), robots.txt and
sitemap answer, sampled sitemap pages and the pages they link to answer 200 and
declare their own canonical, and no URL is claimed as canonical by many
different pages. Prints one line per problem and exits 1 when there is any.

Known and accepted: on verified-skill.com a byte-identical skill copy points at
the most-starred copy (same last path segment under /skills/); on spec-weave.com
an untranslated locale page (/de/..., /pt-BR/...) points at the English page.
"""
import collections
import concurrent.futures
import random
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

DEFAULT_SITES = ["https://verified-skill.com", "https://anymodel.dev", "https://spec-weave.com"]
UA = {"User-Agent": "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)"}
ASSET = re.compile(r"\.(png|jpe?g|svg|webp|avif|gif|ico|css|js|mjs|woff2?|webmanifest|xml|txt|json|pdf|mp4|webm|zip|dmg)$|^/(_next|api|cdn-cgi)/")
MANY = 5  # distinct pages claiming one canonical before it is reported


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def fetch(url, follow=True):
    opener = urllib.request.build_opener() if follow else urllib.request.build_opener(NoRedirect)
    try:
        with opener.open(urllib.request.Request(url, headers=UA), timeout=30) as r:
            return r.status, r.geturl(), r.read().decode("utf8", "replace"), r.headers
    except urllib.error.HTTPError as e:
        return e.code, url, "", e.headers
    except Exception as e:  # DNS, TLS, timeout
        return 0, url, str(e)[:80], {}


def norm(url):
    return url.split("#")[0].rstrip("/")


def page_facts(url):
    status, final, body, _ = fetch(url)
    if status == 0 or status >= 500:  # one cold render or timeout is not a finding
        time.sleep(3)
        status, final, body, _ = fetch(url)
    canon = re.findall(r'<link[^>]*rel="canonical"[^>]*href="([^"]*)"', body) + re.findall(
        r'<link[^>]*href="([^"]*)"[^>]*rel="canonical"', body
    )
    robots = " ".join(re.findall(r'<meta[^>]*name="robots"[^>]*content="([^"]*)"', body)).lower()
    links = {h.replace("&amp;", "&") for h in re.findall(r'href="(/[^"#]*)"', body)}
    return {"url": url, "status": status, "final": final, "canon": canon, "noindex": "noindex" in robots, "links": links}


def audit(site, sample):
    site = site.rstrip("/")
    host = urllib.parse.urlparse(site).netloc
    problems = []

    for variant in (f"http://{host}/", f"https://www.{host}/"):
        status, _, _, headers = fetch(variant, follow=False)
        target = (headers.get("Location") or "") if headers else ""
        if status == 0:
            continue  # no www record is fine
        if status not in (301, 308) or norm(target) != site:
            problems.append(f"host form: {variant} answers {status} {target or '(no redirect)'}, expected a permanent redirect to {site}/")

    status, _, robots, _ = fetch(site + "/robots.txt")
    if status != 200:
        problems.append(f"robots.txt: HTTP {status}")
    status, _, sitemap, _ = fetch(site + "/sitemap.xml")
    locs = re.findall(r"<loc>([^<]+)</loc>", sitemap)
    if status != 200 or not locs:
        problems.append(f"sitemap.xml: HTTP {status}, {len(locs)} URLs")
    wrong_host = [u for u in locs if not u.startswith(site)]
    if wrong_host:
        problems.append(f"sitemap: {len(wrong_host)} URLs on another host form, e.g. {wrong_host[0]}")

    sections = collections.defaultdict(list)
    for u in locs:
        sections[urllib.parse.urlparse(u).path.strip("/").split("/")[0]].append(u)
    rng = random.Random()
    pages = [site + "/"] + [u for group in sections.values() for u in rng.sample(group, min(len(group), sample))]
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        facts = list(pool.map(page_facts, dict.fromkeys(pages)))
    seen = {norm(f["url"]) for f in facts}
    linked = {site + l for f in facts for l in f["links"] if not ASSET.search(l.split('?')[0])}
    linked = [u for u in linked if norm(u) not in seen]
    rng.shuffle(linked)
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        facts += list(pool.map(page_facts, linked[: sample * 20]))

    in_sitemap = {norm(u) for u in locs}
    claimed = collections.defaultdict(set)
    for f in facts:
        url, canon = f["url"], (f["canon"][0] if f["canon"] else None)
        listed = norm(url) in in_sitemap
        if f["status"] != 200:
            if listed or f["status"] >= 500 or f["status"] == 0:
                problems.append(f"HTTP {f['status']}: {url}" + (" (in sitemap)" if listed else ""))
            continue
        if len(set(f["canon"])) > 1:
            problems.append(f"several canonicals: {url} -> {sorted(set(f['canon']))}")
        if listed and f["noindex"]:
            problems.append(f"noindex page in sitemap: {url}")
        if canon is None:
            if not f["noindex"] and norm(f["final"]) == norm(url):
                problems.append(f"no canonical: {url}")
            continue
        if not canon.startswith(site):
            problems.append(f"canonical on another host form: {url} -> {canon}")
        if norm(canon) == norm(url) or norm(canon) == norm(f["final"]):
            continue
        same_skill = "/skills/" in url and canon.rsplit("/", 1)[-1] == url.split("?")[0].rsplit("/", 1)[-1]
        path = urllib.parse.urlparse(url).path
        same_page_other_locale = norm(canon) == norm(site + re.sub(r"^/[a-z]{2}(-[A-Za-z]{2,4})?(?=/)", "", path))
        if not same_skill and not same_page_other_locale:
            claimed[norm(canon)].add(url)
            if f["noindex"]:
                problems.append(f"noindex page with a canonical to another URL: {url} -> {canon}")
    for canon, sources in claimed.items():
        if len(sources) >= MANY:
            problems.append(f"{len(sources)} different pages claim {canon} as canonical, e.g. {sorted(sources)[0]}")
        elif not any("noindex page with a canonical" in p and canon in p for p in problems):
            for s in sorted(sources):
                if "?" not in s:
                    problems.append(f"canonical points elsewhere: {s} -> {canon}")

    print(f"{site}: {len(locs)} sitemap URLs, {len(facts)} pages fetched, {len(problems)} problems")
    for p in sorted(set(problems)):
        print(f"  - {p}")
    return len(set(problems))


def main():
    args = sys.argv[1:]
    sample = 6
    if "--sample" in args:
        i = args.index("--sample")
        sample = int(args[i + 1])
        del args[i : i + 2]
    sites = [a for a in args if a.startswith("http")] or DEFAULT_SITES
    total = sum(audit(s, sample) for s in sites)
    sys.exit(1 if total else 0)


if __name__ == "__main__":
    main()
