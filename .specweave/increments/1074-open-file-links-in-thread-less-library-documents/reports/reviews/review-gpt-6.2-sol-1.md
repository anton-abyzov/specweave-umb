<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=. base=11100aa81c14d35fcbd628804907f9e27a421809 head=11100aa81c14d35fcbd628804907f9e27a421809 at=2026-12-01T02:11:23.579Z -->
# Review: 1074-open-file-links-in-thread-less-library-documents Open file links in thread-less Library documents
Verdict: ship · risk: medium · 8 files · 2 findings (2 medium)

Reviewer: GPT-6.2 Sol (OpenAI, Codex), November 30, 2026, fresh context, read-only. Author: Claude. Gemini 4 Neon was first in order but refused on Copilot Enterprise (monthly quota) and Cursor (not in weekly usage). Reviewed app commit `4b8220a644e9237b898ed13e4914c11bbaa0c752`. Static review only.

## [medium] apps/web/src/components/studio/shell/LibraryFileViewer.tsx:193 Relative links resolve from the workspace root

In `/repo/docs/report.md`, `[Details](./details.md)` opens `/repo/details.md` when that file exists, even if the intended sibling `/repo/docs/details.md` also exists. The Library passes the workspace root as `cwd` and omits the document directory. `apps/web/src/components/ChatMarkdown.tsx:2735` then uses `cwd` as the link base. Pass the document directory separately and retain the workspace root for file reads.

## [medium] apps/web/src/components/ChatMarkdown.tsx:2978 A delayed file lookup can replace another document's viewer content

Click a bare filename in a Library document, close it, and open a second document before the host lookup returns. The lookup checks only whether a later lookup superseded it. `apps/web/src/lib/openInFront.ts:301` then puts the first document's file into whichever overlay is active. Back returns to the second document. Bind the lookup to the originating document and discard the result when that document leaves the viewer.

AC-01 works for the direct file-open path, including the filename header and Back, with the exceptions above. AC-02 gates the panel button on the source thread and opens that thread's panel. AC-03 carries the source environment through the file read and preserves threaded placement. AC-04 returns before opening a panel or focused viewer when the overlay is closed and the target has no thread.

Nits: none.
