// Read-only: exports the questions agents asked in one project, secrets redacted.
// usage: node extract.mjs <projectId> <label> <out.json>
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const [, , P, label, out] = process.argv;
if (!/^[\w:-]+$/.test(P)) throw new Error("bad project id");
const q = (sql) => execFileSync("specweave-studio", ["db", "query", sql], { maxBuffer: 2 ** 30, encoding: "utf8" })
  .split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l));
const redact = (s) => String(s ?? "")
  .replace(/\b(sk|pk|rk|ghp|gho|ghs|ghu|github_pat|glpat|xox[abprs]|AIza|AKIA|npm|whsec|hf|phc|phx|cfut|cfat)[-_]?[A-Za-z0-9_\-]{12,}/g, "[redacted]")
  .replace(/\beyJ[\w-]{10,}\.[\w.-]+/g, "[redacted]")
  .replace(/-----BEGIN[\s\S]+?-----END[^-]+-----/g, "[redacted]")
  .replace(/((?:password|passwd|passphrase|token|secret|api[ _-]?key|пароль|code)\s*(?:is|=|:)\s*)[`"']?[^\s`"',;]{6,}/gi, "$1[redacted]")
  .replace(/\b(?=[A-Za-z0-9+_-]*\d)(?=[A-Za-z0-9+_-]*[A-Z])(?=[A-Za-z0-9+_-]*[a-z])[A-Za-z0-9+_-]{32,}\b/g, "[redacted]")
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]");
const cut = (s, n) => { s = redact(s); return s.length > n ? s.slice(0, n) + "…" : s; };
const threads = new Map(q(`SELECT thread_id id,title,runtime_mode mode,created_at c,json_extract(payload_json,'$.lineage.relationshipToParent') rel,json_extract(payload_json,'$.lineage.parentThreadId') parent,json_extract(payload_json,'$.creationSource') src FROM orchestration_v2_projection_threads WHERE project_id='${P}'`).map((t) => [t.id, t]));
const toParentAgent = (t) => t.rel === "subagent" && (t.src === "provider" || (typeof t.parent === "string" && !t.parent.startsWith("project-coordinator:")));
const J = `JOIN orchestration_v2_projection_threads h ON h.thread_id=m.thread_id WHERE h.project_id='${P}'`;
const items = q(`SELECT m.thread_id t,m.type,m.status,m.payload_json p FROM orchestration_v2_projection_turn_items m ${J} AND m.type IN ('user_input_request','approval_request','access_request','secret_request')`);
const cards = new Map();
for (const r of items) {
  const p = JSON.parse(r.p), t = threads.get(r.t);
  let rid = String(p.requestId ?? p.id).replace(/^turn-item:/, "");
  while (/^update-reopen(-approval)?:/.test(rid)) rid = rid.replace(/^update-reopen(-approval)?:/, "");
  const key = r.t + "|" + rid;
  const answers = p.questionAnswer?.answers ?? p.answers ?? null;
  const c = { kind: "card", type: r.type, key, thread: r.t, title: t.title, mode: t.mode, toParentAgent: toParentAgent(t), status: r.status,
    source: /^ask-user:/.test(rid) ? "ask_user" : /^payment/.test(rid) ? "payment_gate" : r.type === "user_input_request" ? "native_question" : r.type,
    askedAt: p.startedAt, answeredAt: p.completedAt, presence: p.answeredBy?.presence ?? p.questionAnswer?.answeredBy?.presence ?? null, route: p.answeredBy?.route ?? null,
    accessStatus: p.accessStatus ?? null, summary: cut(p.accessTitle ? p.accessTitle + ": " + p.reason : p.prompt ?? p.title ?? p.reason ?? "", 400),
    questions: (p.questions ?? []).map((x) => { const a = answers?.[x.id]; const as = a == null ? null : Array.isArray(a) ? a : typeof a === "object" ? a.answers ?? [JSON.stringify(a)] : [a];
      const rec = (x.options ?? []).filter((o) => o.recommended || /\(recommended\)/i.test(o.label)).map((o) => o.label);
      const norm = (s) => String(s).replace(/\s*\(recommended\)/i, "").trim().toLowerCase();
      const joined = as?.map(norm);
      const outcome = !as?.length ? "unanswered" : !rec.length ? "no_recommendation" : joined.every((v) => rec.some((o) => norm(o) === v || v.split(/,\s*/).every((z) => rec.some((k) => norm(k) === z)))) ? "recommended"
        : (x.options ?? []).some((o) => joined.includes(norm(o.label))) ? "other_option" : /recommend/i.test(as.join(" ")) ? "recommended" : "free_text";
      return { header: cut(x.header, 60), question: cut(x.question, 600), options: (x.options ?? []).map((o) => cut(o.label, 90)), recommended: rec.map((s) => cut(s, 90)), answer: as ? cut(as.join(", "), 300) : null, outcome }; }) };
  const prev = cards.get(key);
  if (!prev) { cards.set(key, { ...c, asks: 1 }); continue; }
  const answered = [prev, c].filter((v) => v.questions.some((z) => z.answer) || v.accessStatus);
  const best = answered.sort((a, b) => (b.answeredAt ?? "").localeCompare(a.answeredAt ?? ""))[0] ?? c;
  cards.set(key, { ...best, askedAt: [prev.askedAt, c.askedAt].filter(Boolean).sort()[0], asks: prev.asks + 1 });
}
const users = q(`SELECT m.thread_id t,m.created_at at,json_extract(m.payload_json,'$.text') x,json_extract(m.payload_json,'$.createdBy') b,m.message_id id FROM orchestration_v2_projection_messages m ${J} AND m.role='user' ORDER BY m.created_at`)
  .filter((m) => m.b === "user" || m.id.startsWith("telegram-message:"));
const byThread = Map.groupBy(users, (u) => u.t);
const asst = q(`SELECT m.thread_id t,m.run_id r,m.created_at at,m.updated_at up,json_extract(m.payload_json,'$.text') x FROM orchestration_v2_projection_messages m ${J} AND m.role='assistant' ORDER BY m.created_at`);
const last = new Map(); for (const a of asst) if (a.x?.trim()) last.set(a.t + "|" + (a.r ?? a.at), a);
const reports = [];
const NONE = /^\W*(none|no blockers?|nothing|n\/a|нет)\b/i;
const ASK = /(\?\s*[*_)"”]*\s*$)|\b(want me to|should i|shall i|would you like|do you want|say the word|let me know (if|which|whether)|reply (with|“|")|your call|which (one|option)|tell me (which|if|whether)|approve)\b/i;
for (const a of last.values()) {
  const t = threads.get(a.t); if (!t) continue;
  const i = a.x.search(/\*\*Blockers?:?\*\*:?/i);
  let kind, text;
  if (i >= 0) { text = a.x.slice(i).replace(/^\*\*Blockers?:?\*\*:?\s*/i, ""); if (NONE.test(text)) continue; kind = "blockers"; }
  else { const tail = a.x.trim().split(/\n\s*\n/).at(-1); if (!ASK.test(tail)) continue; kind = "chat"; text = tail; }
  const reply = (byThread.get(a.t) ?? []).find((u) => u.at > a.up);
  reports.push({ kind, thread: a.t, title: t.title, mode: t.mode, toParentAgent: toParentAgent(t), askedAt: a.up, text: cut(text, 1100), answeredAt: reply?.at ?? null, answer: reply ? cut(reply.x, 400) : null });
}
// a decision restated by several reports before one reply is one ask
const merged = new Map();
for (const r of reports.sort((a, b) => a.askedAt.localeCompare(b.askedAt))) {
  const k = r.kind + "|" + r.thread + "|" + (r.answeredAt ?? "open"); const p = merged.get(k);
  merged.set(k, p ? { ...r, askedAt: p.askedAt, asks: p.asks + 1 } : { ...r, asks: 1 });
}
const REC = /\b(as (you )?recommend\w*|go (ahead )?(with|as) (the |your |all )?recommend\w*|(do|use|follow|accept|proceed with|take) (all |the |your |everything )*(as )?recommend\w*|\/recommended|\$recommended|как рекоменд\w*)/i;
const isRec = (u) => u.x && u.x.length < 1500 && REC.test(u.x);
const recMsgs = users.filter(isRec);
const res = { label, projectId: P, exportedAt: new Date().toISOString(),
  coverage: { threads: threads.size, modes: Object.fromEntries(Object.entries(Object.groupBy([...threads.values()], (t) => t.mode)).map(([k, v]) => [k, v.length])), firstThread: [...threads.values()].map((t) => t.c).sort()[0], firstMessage: asst[0]?.at, assistantReports: last.size, personMessages: users.length },
  recommendedMessages: { count: recMsgs.length, slashCount: recMsgs.filter((u) => /[\/$]recommended/.test(u.x)).length, samples: recMsgs.slice(-60).map((u) => ({ at: u.at, text: cut(u.x, 220) })) },
  cards: [...cards.values()], reports: [...merged.values()] };
writeFileSync(out, JSON.stringify(res, null, 1));
const n = (a, f) => Object.fromEntries(Object.entries(Object.groupBy(a, f)).map(([k, v]) => [k, v.length]));
console.log(JSON.stringify({ coverage: res.coverage, rec: recMsgs.length, slash: res.recommendedMessages.slashCount, cards: n(res.cards, (c) => c.source + (c.toParentAgent ? "/parent" : "")), qOutcome: n(res.cards.filter((c) => c.source === "ask_user").flatMap((c) => c.questions), (x) => x.outcome), presence: n(res.cards, (c) => String(c.presence)), reports: n(res.reports, (r) => r.kind + (r.toParentAgent ? "/parent" : "") + (r.answeredAt ? "/answered" : "/open")) }, null, 1));
