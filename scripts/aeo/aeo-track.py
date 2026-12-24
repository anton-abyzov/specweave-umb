#!/usr/bin/env python3
"""Ask AI assistants our buyers' questions and record whether they name us.

    python3 scripts/aeo/aeo-track.py                         all prompts, all engines
    python3 scripts/aeo/aeo-track.py --engines claude        one engine
    python3 scripts/aeo/aeo-track.py --limit 3 --out /tmp/x  quick trial
    python3 scripts/aeo/aeo-track.py --report-only           rebuild the report from history
    python3 scripts/aeo/aeo-track.py --self-test             score fixed samples, call nothing

Engines run on subscriptions only, never per-token keys:
  claude  `claude -p --model sonnet`, WebSearch and WebFetch only, from an empty folder
  chatgpt `codex exec` on GPT-6.3 Astra in Fast mode with live web search
  gemini  `agy -p` (Antigravity, Google account sign-in) on Gemini 4 Neon

Each answer is scored: which of our products it names, which watched competitors
it names, which URLs it cites and which of them are ours. A run appends one JSON
line per prompt and engine to history.jsonl and writes report-YYYY-MM-DD.md with
share of voice, the change since the previous run and the gaps (prompts where a
competitor is named and we are not). An engine that fails or is out of quota is
recorded as unavailable, never as "not mentioned".
"""
import argparse
import concurrent.futures
import csv
import datetime as dt
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_OUT = Path.home() / ".specwithcode/m4/evidence/aeo"

# Aliases are matched case-insensitively on word boundaries.
PRODUCTS = {
    "persi": {"aliases": [r"\bpersi\.dev\b", r"\bpersi\b", r"\bgetpersi\b"], "strong": r"\bpersi\.dev\b|\bgetpersi\b|github\.com/anton-abyzov/persi\b",
              "domains": ["persi.dev", "github.com/getpersi", "github.com/anton-abyzov/persi"]},
    "specweave": {"aliases": [r"\bspec-?weave\b"], "domains": ["spec-weave.com", "github.com/anton-abyzov/specweave", "npmjs.com/package/specweave"]},
    "vskill": {"aliases": [r"\bverified[- ]skill\b", r"\bvskill\b"], "domains": ["verified-skill.com", "github.com/anton-abyzov/vskill", "npmjs.com/package/vskill"]},
}
# Sentences about namesakes (Idaho's retirement system, the genealogy index) are
# dropped before a bare "Persi" is counted.
PERSI_NAMESAKE = re.compile(r"retirement|pension|idaho|periodical source index|genealog", re.I)
# Engines must never fall back to per-token keys.
KEY_VARS = ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "OPENAI_API_KEY", "CODEX_API_KEY", "AZURE_OPENAI_API_KEY",
            "GEMINI_API_KEY", "GOOGLE_API_KEY", "GOOGLE_GENAI_USE_VERTEXAI", "GOOGLE_CLOUD_PROJECT",
            "GOOGLE_APPLICATION_CREDENTIALS")


def clean_env(**extra):
    env = {k: v for k, v in os.environ.items() if k not in KEY_VARS}
    env.update(extra)
    return env

QUOTA_PAT = re.compile(r"usage limit|rate limit|hit your limit|limit reached|quota|credit balance|purchase more credits|not included in your", re.I)
URL_PAT = re.compile(r"https?://[^\s)\]>\"'`,]+")

INSTRUCTION = (
    "Answer this question the way you would for any developer who asked it. "
    "Search the web if it helps. Name specific tools, give one line on each, "
    "and list the sources you relied on as full URLs at the end.\n\nQuestion: "
)


def load_prompts(path):
    with open(path, newline="", encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh, delimiter="\t"))
    for r in rows:
        r["competitors"] = [c.strip() for c in r["competitors"].split(",") if c.strip()]
    return rows


def run_claude(prompt, timeout):
    exe = os.environ.get("AEO_CLAUDE", str(Path.home() / ".local/bin/claude"))
    with tempfile.TemporaryDirectory(prefix="aeo-") as cwd:
        p = subprocess.run(
            [exe, "-p", INSTRUCTION + prompt, "--model", "sonnet", "--output-format", "text",
             "--tools", "WebSearch,WebFetch", "--allowedTools", "WebSearch,WebFetch",
             # keep user CLAUDE.md, hooks and MCP servers out so nothing biases the answer
             "--setting-sources", "project", "--strict-mcp-config", "--no-session-persistence"],
            cwd=cwd, capture_output=True, text=True, timeout=timeout,
            env=clean_env(CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC="1"),
        )
    return p.returncode, p.stdout, p.stderr, "claude-sonnet"


def run_chatgpt(prompt, timeout):
    model = os.environ.get("AEO_CODEX_MODEL", "gpt-6.3-astra")
    with tempfile.TemporaryDirectory(prefix="aeo-") as cwd:
        # a private CODEX_HOME holding only the sign-in, so no AGENTS.md, skills,
        # memories or config of Anton's reach the answer
        home = Path(cwd) / "codex-home"
        home.mkdir()
        auth = Path(os.environ.get("CODEX_HOME", Path.home() / ".codex")) / "auth.json"
        if auth.exists():
            (home / "auth.json").symlink_to(auth)
        work = Path(cwd) / "work"
        work.mkdir()
        out = Path(cwd) / "answer.txt"
        p = subprocess.run(
            ["codex", "exec", "--ephemeral", "--skip-git-repo-check", "--ignore-rules", "--ignore-user-config",
             "-s", "read-only",
             "-m", model, "-c", "service_tier=priority", "-c", "model_reasoning_effort=low",
             "-c", "web_search=live", "-o", str(out), INSTRUCTION + prompt],
            cwd=work, capture_output=True, text=True, timeout=timeout, env=clean_env(CODEX_HOME=str(home)),
        )
        text = out.read_text(encoding="utf-8") if out.exists() else ""
    return p.returncode, text, p.stdout[-2000:] + p.stderr[-2000:], model


def run_gemini(prompt, timeout):
    model = os.environ.get("AEO_GEMINI_MODEL", "gemini-4-neon-low")
    ask_text = "Use web search only. Do not run shell commands. " + INSTRUCTION + prompt
    with tempfile.TemporaryDirectory(prefix="aeo-") as cwd:
        # now and then the model reaches for a shell command, headless mode refuses it and the
        # answer is lost: ask once more, never widen its permissions
        for _ in range(2):
            p = subprocess.run(
                ["agy", "-p", ask_text, "--model", model, "--disable-slash-commands", "--output-format", "json"],
                cwd=cwd, capture_output=True, text=True, timeout=timeout, env=clean_env(),
            )
            text = gemini_text(p.stdout)
            if text or "auto-denied" not in p.stdout + p.stderr:
                break
    return p.returncode, text, p.stderr[-2000:], model


def gemini_text(out):
    """the answer inside agy's JSON, or "" when there is none; a warning line may come first"""
    try:
        data = json.loads(out[out.index("{"):])
    except ValueError:
        return ""
    return data.get("response") or data.get("result") or data.get("text") or ""


ENGINES = {"claude": run_claude, "chatgpt": run_chatgpt, "gemini": run_gemini}


def mentions(text):
    found = []
    low = text.lower()
    for name, spec in PRODUCTS.items():
        if name == "persi" and not re.search(spec["strong"], low):
            # bare "Persi": ignore sentences about namesakes, then look again
            kept = " ".join(x for x in re.split(r"(?<=[.!?\n])\s+", low) if not PERSI_NAMESAKE.search(x))
            if re.search(r"\bpersi\b", kept):
                found.append(name)
            continue
        if any(re.search(a, low) for a in spec["aliases"]):
            found.append(name)
    return found


def competitors_named(text, competitors):
    low = text.lower()
    return [c for c in competitors if re.search(r"(?<![\w-])" + re.escape(c.lower()) + r"(?![\w-])", low)]


def urls_in(text):
    seen = []
    for u in URL_PAT.findall(text):
        u = u.rstrip(".;:")
        if u not in seen:
            seen.append(u)
    return seen


def url_products(url):
    """products whose site or repo this URL is; host anchored, case-insensitive"""
    m = re.match(r"https?://(?:www\.)?([^/?#]+)([^?#]*)", url, re.I)
    if not m:
        return []
    hostpath = (m.group(1) + m.group(2)).lower().rstrip("/")
    out = []
    for name, spec in PRODUCTS.items():
        for d in spec["domains"]:
            if hostpath == d or hostpath.startswith(d + "/"):
                out.append(name)
                break
    return out


def our_urls(urls, product=None):
    """URLs of any of our products, or of one product when given"""
    if product:
        return [u for u in urls if product in url_products(u)]
    return [u for u in urls if url_products(u)]


def score(prompt_row, engine, model, rc, text, err):
    status = "ok"
    if rc == 0 and len(text.strip()) < 400 and QUOTA_PAT.search(text):
        status = "quota"
    elif rc != 0 or not text.strip():
        status = "unavailable"
        if QUOTA_PAT.search(err + text):
            status = "quota"
    urls = urls_in(text) if status == "ok" else []
    return {
        "prompt_id": prompt_row["id"], "product": prompt_row["product"], "intent": prompt_row["intent"],
        "prompt": prompt_row["prompt"], "engine": engine, "model": model, "status": status,
        "mentioned": mentions(text) if status == "ok" else [],
        "competitors": competitors_named(text, prompt_row["competitors"]) if status == "ok" else [],
        "urls": urls, "our_urls": our_urls(urls), "product_urls": our_urls(urls, prompt_row["product"]),
        "excerpt": text.strip()[:1200] if status == "ok" else (err.strip()[-300:]),
        "answer": text.strip() if status == "ok" else "",
    }


def ask(prompt_row, engine, timeout):
    try:
        rc, text, err, model = ENGINES[engine](prompt_row["prompt"], timeout)
    except subprocess.TimeoutExpired:
        rc, text, err, model = 124, "", "timeout", engine
    except FileNotFoundError as e:
        rc, text, err, model = 127, "", str(e), engine
    return score(prompt_row, engine, model, rc, text, err)


def read_history(path):
    if not path.exists():
        return []
    return [json.loads(l) for l in path.read_text(encoding="utf-8").splitlines() if l.strip()]


def names_us(r):
    """the prompt itself names this product, so the answer echoes it: scored on
    citation and accuracy, never counted in share of voice"""
    return r["product"] in mentions(r["prompt"])


def latest_per_pair(history):
    """for each product and engine, the rows of the latest run that has ok answers for it,
    so a partial run (--only, one engine) never hides the real previous numbers"""
    best = {}
    for r in history:
        if r["status"] != "ok":
            continue
        k = (r["product"], r["engine"])
        if r["run"] > best.get(k, ""):
            best[k] = r["run"]
    return [r for r in history if best.get((r["product"], r["engine"])) == r["run"]]


def summarize(rows):
    """share of voice per product and engine over unbranded prompts of that product, ok rows only"""
    out = {}
    for r in rows:
        if r["status"] != "ok" or names_us(r):
            continue
        k = (r["product"], r["engine"])
        s = out.setdefault(k, {"asked": 0, "named": 0, "cited": 0})
        s["asked"] += 1
        s["named"] += r["product"] in r["mentioned"]
        s["cited"] += bool(our_urls(r["urls"], r["product"]))
    return out


def write_report(out_dir, run_id, rows, prev_rows):
    day = run_id[:10]
    lines = [f"# AEO tracker run {day}", "", f"Run `{run_id}`. Prompts: `scripts/aeo/prompts.tsv`. "
             "Share of voice = unbranded prompts for that product whose answer names it "
             "(prompts that name us in the question are listed separately). Engines are CLI proxies (`claude -p`, `codex exec`), not the consumer apps. "
             "One sample per prompt: a change of 1 or 2 prompts between runs is noise.", ""]
    engines = sorted({r["engine"] for r in rows})
    for e in engines:
        st = [r for r in rows if r["engine"] == e]
        bad = [r for r in st if r["status"] != "ok"]
        if bad:
            lines.append(f"- {e}: {len(bad)} of {len(st)} answers unavailable ({', '.join(sorted({r['status'] for r in bad}))}); not counted as misses.")
    lines.append("")
    now, before = summarize(rows), summarize(prev_rows)
    lines += ["| Product | Engine | Named | Cited our URL | Previous run |", "|---|---|---|---|---|"]
    for (prod, eng), s in sorted(now.items()):
        p = before.get((prod, eng))
        prev = f"{p['named']}/{p['asked']}" if p else "none"
        lines.append(f"| {prod} | {eng} | {s['named']}/{s['asked']} | {s['cited']}/{s['asked']} | {prev} |")
    lines += ["", "## Gaps: a competitor is named, we are not", ""]
    gaps = [r for r in rows if r["status"] == "ok" and not names_us(r)
            and r["product"] not in r["mentioned"] and r["competitors"]]
    gaps.sort(key=lambda r: -len(r["competitors"]))
    for r in gaps:
        lines.append(f"- `{r['prompt_id']}` ({r['engine']}, {r['intent']}) \"{r['prompt']}\" names: {', '.join(r['competitors'])}")
    if not gaps:
        lines.append("- none")
    lines += ["", "## Most-cited sources (pages to get listed on or out-rank)", ""]
    counts = {}
    for r in rows:
        if names_us(r):
            continue
        for u in r["urls"]:
            host = re.sub(r"^https?://(www\.)?", "", u, flags=re.I).split("/")[0].split("?")[0].split("#")[0].lower()
            counts[host] = counts.get(host, 0) + 1
    for host, n in sorted(counts.items(), key=lambda kv: -kv[1])[:20]:
        lines.append(f"- {host}: {n}")
    lines += ["", "## Prompts that name us (check the description is right)", ""]
    for r in [r for r in rows if r["status"] == "ok" and names_us(r)]:
        cited = ", ".join(r["our_urls"]) or "no URL of ours cited"
        first = r["excerpt"].replace("\n", " ")[:220]
        lines.append(f"- `{r['prompt_id']}` ({r['engine']}) {cited}. Answer starts: \"{first}\"")
    lines += ["", "## Wins: we are named unprompted", ""]
    wins = [r for r in rows if r["status"] == "ok" and not names_us(r)
            and r["product"] in r["mentioned"]]
    for r in wins:
        lines.append(f"- `{r['prompt_id']}` ({r['engine']}) \"{r['prompt']}\"" + (f" cites {', '.join(r['our_urls'])}" if r["our_urls"] else ""))
    if not wins:
        lines.append("- none")
    path = out_dir / f"report-{day}.md"
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return path


def self_test():
    row = {"id": "t", "product": "persi", "intent": "category", "prompt": "q",
           "competitors": ["T3 Code", "Conductor", "Orca"]}
    a = score(row, "claude", "m", 0, "Try Persi (https://persi.dev/compare/) or Conductor. See https://conductor.build", "")
    assert a["mentioned"] == ["persi"], a
    assert a["competitors"] == ["Conductor"], a
    assert a["our_urls"] == ["https://persi.dev/compare/"], a
    b = score(row, "claude", "m", 0, "Percy is a visual testing tool; PERSI is the Idaho retirement system.", "")
    assert b["mentioned"] == [], b
    c = score(row, "chatgpt", "m", 1, "", "ERROR: You've hit your usage limit.")
    assert c["status"] == "quota" and c["mentioned"] == [], c
    d = score({**row, "product": "specweave", "competitors": ["GitHub Spec Kit", "Kiro"]}, "claude", "m", 0,
              "Use GitHub Spec Kit, Kiro or SpecWeave (spec-weave.com).", "")
    assert d["mentioned"] == ["specweave"] and d["competitors"] == ["GitHub Spec Kit", "Kiro"], d
    e = score({**row, "product": "vskill", "competitors": ["skills.sh"]}, "claude", "m", 0,
              "verified-skill.com scans skills; skills.sh lists them.", "")
    assert e["mentioned"] == ["vskill"] and e["competitors"] == ["skills.sh"], e
    with tempfile.TemporaryDirectory() as t:
        p = write_report(Path(t), "2026-12-23T00:00:00Z", [a, b, c, d, e], [b])
        txt = p.read_text()
        assert "| persi | claude | 1/2 |" in txt and "unavailable (quota)" in txt, txt
        f = score({**row, "intent": "brand", "prompt": "What is Persi?"}, "claude", "m", 0, "Persi (persi.dev) runs agents.", "")
        g = score({**row, "product": "specweave", "intent": "comparison", "prompt": "Spec Kit vs Kiro?",
                   "competitors": ["Kiro"]}, "claude", "m", 0, "Kiro is good.", "")
        p = write_report(Path(t), "2026-12-25T00:00:00Z", [g], [])
        assert "| specweave | claude | 0/1 |" in p.read_text(), p.read_text()
        p = write_report(Path(t), "2026-12-24T00:00:00Z", [a, f], [])
        txt = p.read_text()
        assert "| persi | claude | 1/1 |" in txt and "`t` (claude) no URL of ours cited" in txt, txt
    prompts = load_prompts(HERE / "prompts.tsv")
    assert len(prompts) >= 24 and {p["product"] for p in prompts} == set(PRODUCTS), len(prompts)
    assert gemini_text('warning\n{"response": "Try Persi"}') == "Try Persi"
    assert gemini_text("no json") == "" and gemini_text("{}") == ""
    assert "GEMINI_API_KEY" not in clean_env() and "GOOGLE_GENAI_USE_VERTEXAI" not in clean_env()
    # review round 1 cases
    x = lambda t, prod="persi": score({**row, "product": prod}, "claude", "m", 0, t, "")
    assert x("PERSI is the Public Employee Retirement System of Idaho. Log in to PERSI at persi.idaho.gov.")["mentioned"] == []
    assert x("PERSI is Idaho's state pension fund.")["mentioned"] == []
    assert x("Percy handles visual regression testing. Percy runs in CI. For coding agents, try Persi.")["mentioned"] == ["persi"]
    assert x("See github.com/anton-abyzov/persi for the source.")["mentioned"] == ["persi"]
    assert url_products("https://Persi.dev/compare/") == ["persi"]
    assert url_products("https://github.com/anton-abyzov/SpecWeave") == ["specweave"]
    for u in ("https://notpersi.dev/x", "https://evil.com/?q=persi.dev", "https://github.com/anton-abyzov/persi-clone"):
        assert url_products(u) == [], u
    y = score(row, "claude", "m", 0, "Try claudex. https://spec-weave.com/", "")
    assert y["our_urls"] == ["https://spec-weave.com/"] and y["product_urls"] == []
    with tempfile.TemporaryDirectory() as t:
        assert "| persi | claude | 0/1 | 0/1 |" in write_report(Path(t), "2026-12-26T00:00:00Z", [y], []).read_text()
    assert score(row, "claude", "m", 0, "You've hit your limit · resets 3pm", "")["status"] == "quota"
    assert "ANTHROPIC_API_KEY" not in clean_env() or not os.environ.get("ANTHROPIC_API_KEY")
    os.environ["OPENAI_API_KEY"] = "x"
    assert "OPENAI_API_KEY" not in clean_env()
    del os.environ["OPENAI_API_KEY"]
    h = [{**a, "run": "r1"}, {**c, "run": "r2"}]
    assert [r["run"] for r in latest_per_pair(h)] == ["r1"]
    print("self-test ok")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--engines", default="claude,chatgpt,gemini")
    ap.add_argument("--prompts", default=str(HERE / "prompts.tsv"))
    ap.add_argument("--out", default=str(DEFAULT_OUT))
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--only", default="", help="comma list of prompt ids or products")
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--timeout", type=int, default=420)
    ap.add_argument("--report-only", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    out = Path(a.out).expanduser()
    out.mkdir(parents=True, exist_ok=True)
    hist_path = out / "history.jsonl"
    history = read_history(hist_path)
    run_ids = sorted({r["run"] for r in history})
    if a.report_only:
        if not run_ids:
            sys.exit("no history")
        last = run_ids[-1]
        prev = latest_per_pair([r for r in history if r["run"] != last])
        print(write_report(out, last, [r for r in history if r["run"] == last], prev))
        return
    prompts = load_prompts(a.prompts)
    if a.only:
        keys = set(a.only.split(","))
        prompts = [p for p in prompts if p["id"] in keys or p["product"] in keys]
    if a.limit:
        prompts = prompts[: a.limit]
    if not prompts:
        sys.exit(f"no prompts match --only {a.only!r}")
    engines = [e for e in a.engines.split(",") if e]
    bad = [e for e in engines if e not in ENGINES]
    if bad:
        sys.exit(f"unknown engine(s) {bad}; choose from {sorted(ENGINES)}")
    run_id = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    jobs = [(p, e) for e in engines for p in prompts]
    rows = []
    # quota probe: if an engine's first answer is out of quota, skip the rest of that engine
    dead = set()
    with concurrent.futures.ThreadPoolExecutor(max_workers=a.workers) as pool:
        for e in engines:
            first = ask(prompts[0], e, a.timeout)
            first["run"] = run_id
            rows.append(first)
            if first["status"] == "quota":
                dead.add(e)
                print(f"{e}: out of quota, skipped", file=sys.stderr)
        rest = [(p, e) for (p, e) in jobs if e not in dead and p is not prompts[0]]
        futs = {pool.submit(ask, p, e, a.timeout): (p, e) for p, e in rest}
        for f in concurrent.futures.as_completed(futs):
            r = f.result()
            r["run"] = run_id
            rows.append(r)
            print(f"{r['engine']} {r['prompt_id']} {r['status']} named={r['mentioned']} comp={len(r['competitors'])}", file=sys.stderr)
    with hist_path.open("a", encoding="utf-8") as fh:
        for r in sorted(rows, key=lambda r: (r["engine"], r["prompt_id"])):
            fh.write(json.dumps(r, ensure_ascii=False) + "\n")
    print(write_report(out, run_id, rows, latest_per_pair(history)))


if __name__ == "__main__":
    main()
