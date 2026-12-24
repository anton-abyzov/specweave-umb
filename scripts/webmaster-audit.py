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
an untranslated locale page (/de/..., /pt-BR/...) points at the English page. Both
only on that site, and only when the named page answers 200 and names itself; a
skill copy must also say so on the page and render the same SKILL.md.
"""
import collections
import concurrent.futures
import html
import html.parser
import random
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

# anymodel.dev was retired on December 19, 2026 and redirects to persi.dev.
DEFAULT_SITES = ["https://verified-skill.com", "https://spec-weave.com"]
UA = {"User-Agent": "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)"}
ASSET = re.compile(r"\.(png|jpe?g|svg|webp|avif|gif|ico|css|js|mjs|woff2?|webmanifest|xml|txt|json|pdf|mp4|webm|zip|dmg)$|^/(_next|api|cdn-cgi)/")
# Parameters that select a view or a position on the same served page (tracking, tab, video time,
# client-side filter of a static page), so a canonical to the bare path is right.
BENIGN_QUERY = re.compile(r"^(utm_.+|ref|from|source|tab|v|t|product)$")
MANY = 5  # distinct pages claiming one canonical before it is reported


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def fetch(url, follow=True):
    """Status, final URL, body, headers. Follows redirects itself: urllib skips 308 on older Pythons."""
    opener = urllib.request.build_opener(NoRedirect)
    for _ in range(6):
        try:
            with opener.open(urllib.request.Request(url, headers=UA), timeout=30) as r:
                kind = (r.headers.get("Content-Type") or "").lower()
                textual = any(t in kind for t in ("html", "xml", "text/")) or not kind
                # A download (installer, archive) is not read: only its status matters.
                return r.status, url, r.read().decode("utf8", "replace") if textual else "", r.headers
        except urllib.error.HTTPError as e:
            target = e.headers.get("Location") if e.headers else None
            if follow and e.code in (301, 302, 303, 307, 308) and target:
                url = urllib.parse.urljoin(url, target)
                continue
            return e.code, url, "", e.headers
        except Exception as e:  # DNS, TLS, timeout
            return 0, url, str(e)[:80], {}
    return 0, url, "too many redirects", {}


def norm(url):
    return url.split("#")[0].rstrip("/")


REPO_LINK = re.compile(r"^https://(github\.com|raw\.githubusercontent\.com)/[^/]+/[^/]+/")
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Head(html.parser.HTMLParser):
    """Canonical links, robots meta and anchors, whatever the quoting or attribute order.

    Also reads the SKILL.md section of a verified-skill.com skill page: its rendered
    text, and the links of its "published earlier as" note.
    """

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canon, self.robots, self.hrefs, self.base = [], [], [], None
        self.readme, self.readme_note_links = [], []
        self._section = self._box = 0  # open-tag depth inside the section / its first div; 0 = outside
        self._box_done = False

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if self._section:
            if tag not in VOID:
                self._section += 1
                if self._box:
                    self._box += 1
                elif tag == "div" and not self._box_done:
                    self._box = 1
            if tag == "a" and a.get("href"):
                if not self._box:
                    self.readme_note_links.append(a["href"].strip())
                elif not REPO_LINK.match(a["href"].strip()):
                    # A link's destination is content too. Links into a GitHub repository are left
                    # out: the renderer resolves relative links against each copy's own repository.
                    self.readme.append(f" <{a['href'].strip()}> ")
        elif tag == "section" and a.get("aria-labelledby") == "skill-readme":
            self._section = 1
        if tag == "link" and "canonical" in a.get("rel", "").lower().split() and a.get("href"):
            self.canon.append(a["href"].strip())
        elif tag == "base" and a.get("href") and self.base is None:
            self.base = a["href"].strip()
        # Only directives every crawler obeys, or Bing's own: a googlebot-only noindex still leaves the page to Bing.
        elif tag == "meta" and a.get("name", "").lower() in ("robots", "bingbot"):
            self.robots.append(a.get("content", "").lower())
        elif tag == "a" and a.get("href"):
            self.hrefs.append(a["href"].strip())

    def handle_endtag(self, tag):
        if self._section and tag not in VOID:
            self._section -= 1
            if self._box:
                self._box -= 1
                if not self._box:
                    self._box_done = True

    def handle_data(self, data):
        if self._box:
            self.readme.append(data)


def same_origin(url, site):
    u, s = urllib.parse.urlparse(url), urllib.parse.urlparse(site)
    return (u.scheme, u.netloc.lower()) == (s.scheme, s.netloc.lower())


def page_facts(url):
    status, final, body, headers = fetch(url)
    if status == 0 or status >= 500:  # one cold render or timeout is not a finding
        time.sleep(3)
        status, final, body, headers = fetch(url)
    kind = ((headers.get("Content-Type") if headers else "") or "").lower()
    head = Head()
    try:
        head.feed(body)
    except Exception:
        pass
    base = urllib.parse.urljoin(final, head.base) if head.base else final
    canon = [urllib.parse.urljoin(base, c) for c in head.canon]
    links = {urllib.parse.urljoin(base, h).split("#")[0] for h in head.hrefs if not h.startswith(("mailto:", "tel:", "javascript:", "#"))}
    return {"url": url, "status": status, "final": final, "canon": canon, "noindex": "noindex" in " ".join(head.robots), "links": links,
            "html": "html" in kind, "readme": " ".join("".join(head.readme).split()),
            "note_links": {norm(urllib.parse.urljoin(base, h)) for h in head.readme_note_links}}


SKILL_COPY_SITES = {"verified-skill.com"}  # byte-identical skill copy -> most-starred copy
LOCALE_COPY_SITES = {"spec-weave.com"}  # untranslated locale page -> English page
_target_facts = {}


def target_facts(url):
    if url not in _target_facts:
        _target_facts[url] = page_facts(url)
    return _target_facts[url]


def target_ok(url):
    """The page a canonical names must itself answer 200, not redirect, and name itself."""
    t = target_facts(url)
    return t["status"] == 200 and exact(t["final"]) == exact(url) and bool(t["canon"]) and norm(t["canon"][0]) == norm(url)


def exact(url):
    """URL without fragment; only the bare origin and origin + "/" are the same address."""
    p = urllib.parse.urlparse(url.split("#")[0])
    return urllib.parse.urlunparse(p._replace(path=p.path or "/"))


def accepted_duplicate(f, page, canon, site):
    """The two documented cases where a page rightly names another page, each on its own site."""
    host = urllib.parse.urlparse(site).netloc.lower()
    up, cp = urllib.parse.urlparse(page).path.rstrip("/"), urllib.parse.urlparse(canon).path.rstrip("/")
    if urllib.parse.urlparse(canon).query:
        return False
    if host in SKILL_COPY_SITES:
        skill = re.compile(r"^/skills/[^/]+/[^/]+/([^/]+)$")
        a, b = skill.match(up), skill.match(cp)
        if not (a and b and a.group(1) == b.group(1)) or not target_ok(canon):
            return False
        # A real copy says so on the page ("published earlier as <link>"). Where both pages
        # render a SKILL.md, the two must match; a copy whose file is no longer shown has nothing to compare.
        if norm(canon) not in f["note_links"]:
            return False
        theirs = target_facts(canon)["readme"]
        return not f["readme"] or not theirs or f["readme"] == theirs
    if host in LOCALE_COPY_SITES:
        locale = re.match(r"^/[a-z]{2}(-[A-Za-z]{2,4})?(/.*|$)", up)
        return bool(locale) and locale.group(2).rstrip("/") == cp and target_ok(canon)
    return False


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
    locs = [html.unescape(u.strip()) for u in re.findall(r"<loc>([^<]+)</loc>", sitemap)]
    if status != 200 or not locs:
        problems.append(f"sitemap.xml: HTTP {status}, {len(locs)} URLs")
    wrong_host = [u for u in locs if not same_origin(u, site)]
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
    linked = {l for f in facts for l in f["links"] if same_origin(l, site) and not ASSET.search(urllib.parse.urlparse(l).path)}
    linked = [u for u in linked if norm(u) not in seen]
    rng.shuffle(linked)
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        facts += list(pool.map(page_facts, linked[: sample * 20]))

    in_sitemap = {exact(u) for u in locs}
    claimed = collections.defaultdict(set)
    for f in facts:
        url, canon = f["url"], (f["canon"][0] if f["canon"] else None)
        listed = exact(url) in in_sitemap  # exactly as listed: /x and /x/ are different addresses
        if f["status"] != 200:
            # A sign-in wall on a linked page is expected; anything else is a broken link or page.
            if listed or f["status"] not in (401, 403):
                problems.append(f"HTTP {f['status']}: {url}" + (" (in sitemap)" if listed else " (linked from a page)"))
            continue
        redirected = norm(f["final"]) != norm(url)
        if listed and exact(f["final"]) != exact(url):  # a trailing-slash hop is a redirect too
            problems.append(f"sitemap URL redirects: {url} -> {f['final']}")
        if redirected and not same_origin(f["final"], site):
            continue  # a link that leaves the site
        if not f["html"]:
            if listed:
                problems.append(f"sitemap URL is not an HTML page: {url}")
            continue  # a linked file, not a page: canonical rules do not apply
        page = f["final"] if redirected else url  # judge the page that was actually served
        if len(set(f["canon"])) > 1:
            problems.append(f"several canonicals: {page} -> {sorted(set(f['canon']))}")
        if listed and f["noindex"]:
            problems.append(f"noindex page in sitemap: {url}")
        if canon is None:
            if not f["noindex"]:
                problems.append(f"no canonical: {page}")
            continue
        if not same_origin(canon, site):
            problems.append(f"canonical on another host form: {page} -> {canon}")
            continue
        if norm(canon) == norm(page) or accepted_duplicate(f, page, canon, site):
            continue
        if f["noindex"]:
            problems.append(f"noindex page with a canonical to another URL: {page} -> {canon}")
            continue
        parsed = urllib.parse.urlparse(page)
        keys = set(urllib.parse.parse_qs(parsed.query, keep_blank_values=True))
        own_path = norm(canon) == norm(urllib.parse.urlunparse(parsed._replace(query="")))
        if own_path and keys and all(BENIGN_QUERY.match(k) for k in keys):
            continue  # tracking or view parameter -> its own page
        claimed[norm(canon)].add(page)
        problems.append(f"canonical points elsewhere: {page} -> {canon}")
    for canon, sources in claimed.items():
        if len(sources) >= MANY:
            problems.append(f"{len(sources)} different pages claim {canon} as canonical, e.g. {sorted(sources)[0]}")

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
