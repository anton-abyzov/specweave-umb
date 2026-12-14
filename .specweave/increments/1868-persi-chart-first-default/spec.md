# Make chart-first and layered visualization the default in Persi

## Problem

On December 14, 2026, a reply about two drives opened with prose and a six-column table. Two rows repeated the same shared free space. The reader had to ask again to see the partition sizes and percentages. The visual-first guidance from increment 1753 explicitly routes comparisons to tables, the HTML tools discourage short visuals, and Markdown lacks a portable way to draw layers.

## Scope

In scope are the shared runtime instructions, report and visual tool guidance, desktop and web chat and Markdown reports, and the native iPhone and Android Markdown readers. Keep old clients readable and audit the Expo client. Leave external skills, relays, previously written messages and release scheduling alone.

## Acceptance Criteria

- [ ] AC-01: Both response styles lead quantitative replies and reports with proportional layers for capacities, partitions, shares and percentages, bars for small comparisons, and a chart for trends. Concise takeaways follow in 1–3 sentences. One-line answers stay plain and qualitative lookups can use tables.
- [ ] AC-02: The generated instructions give a working Markdown chart example, distinguish totals from independent comparisons, and agree with the report, show_visual and html_render tools.
- [ ] AC-03: A closed chart fence renders directly in chat and saved Markdown with readable labels, values and units, proportional layers and calculated shares or independent zero-based bars. Light and dark layouts fit a phone width. A chart needs no script, network or tool call.
- [ ] AC-04: Desktop and native phone readers agree on valid and malformed chart examples. Incomplete or invalid input stays source. The web reader retains copy and source controls. Charts never infer parts from ordinary tables.
- [ ] AC-05: The two-drive example preserves each partition, counts the 238 GB shared pool once, distinguishes the 1 GB reporting difference from unallocated space and keeps even the small FAT32 partition legible.

## Approach

Test the actual runtime text and replace the conflicting directions. Use one bounded, line-oriented chart fence in Markdown, with a common fixture for the three readers. Wire the existing structured fence and native closed-fence paths to accessible, themed views. Keep Mermaid for line charts and HTML for custom graphics. Exercise the real Markdown path with the private disk example in an isolated headless fixture. Store that evidence outside the public app repository. Check native parsing, builds, the gated verification copy and required CI. Record a fresh Gemini review and fix any blockers before merging. Verify and close 1868.

## Decisions

### Asked
- None.

### Defaulted
- D-01 Use one unit per fence and 2–8 nonnegative decimal values. Stacks use the sum of exclusive parts. Independent bars use the maximum or 100 for percentages. Show exact amounts alongside rounded percentages. Do not stretch tiny slices.
- D-02 Use native controls on current clients. Older clients can read the labeled source. Show one container per stack when free space is shared. Keep real drive evidence out of public tests.

### Open
- None.

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Direct quantitative answers and reports to charts
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/html/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/report/tools.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/htmlRender.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/RuntimeInstructions.test.ts

### T-02 Render and verify the same chart fence in chat and reports on desktop and phones
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.output.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/StructuredBlocks.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/structuredBlocks.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChartBlock.tsx, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownParser.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownMedia.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownText.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownChart.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/MarkdownDocumentTests.swift, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/components/MarkdownParser.kt, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/components/MarkdownText.kt, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/components/markdown/MarkdownMedia.kt, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/components/markdown/MarkdownChart.kt, repositories/anton-abyzov/specwithcode/apps/android/app/src/test/kotlin/com/specwithcode/android/MarkdownRenderingTest.kt, repositories/anton-abyzov/specwithcode/packages/shared/test-fixtures/markdown-charts.json, repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md, repositories/anton-abyzov/specwithcode/AGENTS.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/ChatMarkdown.output.test.tsx apps/web/src/components/chat/StructuredBlocks.test.tsx && swift test --package-path apps/ios/SWCKit --filter MarkdownDocumentTests


### T-03 Fit chart instructions into measured budgets and wrap long values on phones
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/html/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/report/tools.ts, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.output.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChartBlock.tsx, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Markdown/MarkdownChart.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/MarkdownDocumentTests.swift, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/components/markdown/MarkdownChart.kt, repositories/anton-abyzov/specwithcode/apps/android/app/src/test/kotlin/com/specwithcode/android/MarkdownRenderingTest.kt, repositories/anton-abyzov/specwithcode/packages/shared/test-fixtures/markdown-charts.json | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mcp/promptSize.test.ts apps/server/src/provider/RuntimeInstructions.test.ts apps/web/src/components/ChatMarkdown.output.test.tsx

### T-04 Keep breakdowns concise and reconcile each stack with its stated total
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/RuntimeInstructions.test.ts apps/server/src/mcp/promptSize.test.ts

### T-05 Guard the Android chart layout at large font scales
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/android/app/src/androidTest/kotlin/com/specwithcode/android/MarkdownChartLayoutTest.kt | Test: cd repositories/anton-abyzov/specwithcode/apps/android && ./gradlew --console=plain :app:connectedDebugAndroidTest

### T-06 Restore the JSON literal type in Android tests
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/android/app/src/test/kotlin/com/specwithcode/android/MarkdownRenderingTest.kt | Test: cd repositories/anton-abyzov/specwithcode/apps/android && ./gradlew --console=plain :app:testDebugUnitTest
