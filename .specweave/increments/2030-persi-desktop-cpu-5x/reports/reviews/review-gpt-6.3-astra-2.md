<!-- specweave review: reviewer=gpt-6.3-astra model=gpt-6.3-astra family=openai author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=c089dfb4216c2afb9130f3529d9fc1cb8501cd5d head=6fa279d89a28640331836706e7a008ea54992c79 at=2026-12-25T09:50:15.589Z -->
# Review: Persi #2055
Verdict: ship
Reviewer context: fresh GPT-6.3-Astra session · 4 files · 2 nonblocking findings

Reviewed `6fa279d89a28640331836706e7a008ea54992c79` against `c089dfb4216c2afb9130f3529d9fc1cb8501cd5d`. All 83 tests in the three requested files passed. No code changes or review registration.

## [medium] `docs/internals/performance-regressions.md:131-138` overstates the hidden-window result

The benchmark forces efficiency and memory saver on a headless page. That reproduces the background GC thread policy and conservative growth, but a real transition to best effort also activates the memory reducer when eligible. See `/tmp/persi-2030/cr/render_thread_impl.cc:1662`, `/tmp/persi-2030/v8/isolate.cc:8034` and `/tmp/persi-2030/v8/heap.cc:3666`. Label the row “Hidden, simulated GC settings” and say which policies it approximates.

The 180-second renderer CPU figures check out at 109.7 → 75.5 and 103.5 → 50.0 ms/s. The short paired hidden run gave 118.8 → 42.7. The actual hidden Electron traces show 20 → 0 minor collections in 20 seconds. They do not establish a 52% CPU reduction in Electron.

## [low] `apps/desktop/src/electron/ElectronProtocol.ts:48-55` overstates V8 guarantees

Quiet periods can shrink a desktop Scavenger semi-space to 1 MiB. Survivors can keep it larger. The default maximum is 32 MiB, subject to embedder limits. A burst can cause a scavenge without promotion. Describe 32 MiB as a requested capacity floor, not permanent resident memory. See `/tmp/persi-2030/v8/heap.cc:3680-3707,4846-4863,4951-4964`.

If an update removes the first flag, [V8’s parser](https://github.com/v8/v8/blob/15.2.124.45/src/flags/flags.cc#L790-L802) reports an error and skips the rest of that string. Replace “ignores” with a warning that both settings can be lost.

## What I checked

**Argument delivery.** [Electron](https://github.com/electron/electron/blob/v44.10.1/shell/browser/web_contents_preferences.cc#L147-L149) appends one argument. [macOS](https://github.com/chromium/chromium/blob/152.0.7977.169/base/process/launch_mac.cc#L261) and [Linux](https://github.com/chromium/chromium/blob/152.0.7977.169/content/browser/child_process_launcher_helper_linux.cc#L92-L93) pass argv. [Windows](https://github.com/chromium/chromium/blob/152.0.7977.169/base/command_line.cc#L690-L699) quotes the value. [Gin](https://github.com/chromium/chromium/blob/152.0.7977.169/gin/v8_initializer.cc#L281-L288) passes it to [V8](https://github.com/v8/v8/blob/15.2.124.45/src/flags/flags.cc#L940-L968), which splits whitespace. The later argument can replace app-wide `--js-flags`, including a custom heap cap. I found no production caller relying on one. Windows and Linux were source-checked only. The Mac harness splits its log at each ` --` and filters out the second flag, so the log alone cannot verify both.

**Window coverage.** `apps/desktop/src/preload.ts:104-116` matches complete roles and a project prefix. No positional renderer argument dependency surfaced in tests or crash reporting. Main and project windows share `apps/desktop/src/window/DesktopWindow.ts:611,1495,1556`. A second account launches the same executable at `apps/desktop/src/accounts/DesktopAccounts.ts:344`. No second change is needed. Quick Ask, artifact apps, screen viewers and separate previews have their own creation paths.

**Memory and fast loads.** `/tmp/persi-2030/v8/heap-controller.cc:62-109,162-201,303-327` applies 2× after the conservative 1.3× cap and minimal 1.1× setting. A visible fast load can collect earlier when V8 would choose up to 4×. These are factors, not collection thresholds. V8 adds young-space capacity and clamps the old-generation target halfway to its maximum. With 3 GiB live and a 4 GiB maximum, that ceiling is 3.5 GiB. Pressure-triggered collection still runs at `/tmp/persi-2030/v8/heap.cc:4021-4041`.

I would ship without a hard RAM cutoff. The 128 GiB Mac showed 48–64 MiB extra RSS per renderer at sampling time, not a peak bound. Four similar windows could add 192–256 MiB. Same-process workers have separate heaps, while ordinary same-isolate frames share one. Separate renderers depend on their launch arguments. On 8 GiB machines, swapping or termination under combined load remains plausible. Measure peak RSS and swap with several windows and workers before claiming low-memory safety. If pressure regresses, drop the growth override first to restore adaptive limits.

**Cache.** [V8’s flag hash](https://github.com/v8/v8/blob/15.2.124.45/src/flags/flags.cc#L587-L628) excludes the semi-space minimum but includes the growth percentage. [Old cached code](https://github.com/v8/v8/blob/15.2.124.45/src/snapshot/code-serializer.cc#L815-L819) can miss once per entry. Stable settings reuse regenerated entries. The [startup snapshot](https://github.com/v8/v8/blob/15.2.124.45/src/snapshot/snapshot.cc#L735-L750) has a separate version check. Neither flag forces a rebuild on every launch.
