# Orbit composer footer

Increment 1750 · T-09 · AC-09 · December 27, 2026

Compared the real composer on `7e8959e56f88d2487396e897c97a49a79244db7c` with [the pull request](https://github.com/anton-abyzov/persi/pull/2136) at `ee4d49e1fbb45d8d156eabc6605b39407ac78e9c` on M5.

## Results

The desktop picker group gained 9 px, from 515 px to 524 px. It now clears the 520 px cutoff for showing the access label beside the model. At 390 px a long model keeps its name and usage ring on the first row with the machine. Access wraps below the model and the voice controls remain on the right.

| Check | Result |
| --- | --- |
| Queued web checks | Formatting passed. All 202 tests across 11 files passed. TypeScript and the production build exited 0. |
| Headless Chromium | All 28 comparisons passed. All 8 controls were visible and hittable in each capture. No smaller hit boxes, horizontal overflow or running animations. |
| Focus and state | Matched the baseline focus rings, message box halo, read-only styling and fallback banner. Disabled actions stay disabled. The model fades once while saving. Also checked the Grove theme, folder guidance, a long machine name and both sides of the 640 px breakpoint. |
| Fixture scope | The coordinator form, machine switcher, model and usage picker, access select, Jarvis and voice controls use the real web components. The inline run-state button follows the workspace markup. The host, catalog and usage data are local stubs. |

## Text contrast

Ratios use computed text and composited background colours from Chromium, including the machine tint. The model and access label share the same muted token.

| Label | Light | Dark |
| --- | ---: | ---: |
| Machine | 9.21:1 | 8.81:1 |
| Model | 5.88:1 | 7.18:1 |
| Saving model | 8.76:1 | 10.47:1 |
| Supervised | 5.88:1 | 7.18:1 |
| Full access | 4.71:1 | 10.65:1 |
| Full access on hover | 5.33:1 | 9.49:1 |
| Full access on keyboard focus | 5.33:1 | 9.49:1 |
| Grove Full access · rest | 4.86:1 | 8.89:1 |
| Grove Full access · hover | 5.24:1 | 4.86:1 |
| Grove Full access · focus | 5.24:1 | 4.86:1 |

Full access measured 4.08:1 on the original light hover and keyboard focus fill. A separate check on Grove found 4.05:1 in light mode and 4.43:1 in dark mode. The dial and label now mix the current theme’s warning text with 20% of its foreground on hover and keyboard focus. Other custom themes were not measured.

## Design and interaction checks

The idle chip uses a lighter decorative border. The machine name and dot still identify it. The machine-coloured edge of the message box is unchanged. The desktop machine label measured 13 px and fit its 24 px button. The coordinator uses the project switcher. The compact-name logic in the thread composer does not run here.

The headless check opened the real model menu, moved the pointer into it and compared the model colour with its hover colour. Both themes kept the emphasis. At 390 px the keyboard ring cleared the neighbouring controls.

The shared queue ran the formatter configured by the pre-commit hook. The commits used `--no-verify` because the worktree has no dependencies installed. The hook has no separate lint step. TypeScript returned three unrelated suggestions and exited successfully. I stopped the older builds when their commits were superseded and ran all checks on the final head.

## Desktop comparison

Before

![Light mode before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-light-1440-long.png)

After

![Light mode after](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-light-1440-long.png)

## Phone comparison

| Before | After |
| --- | --- |
| ![Dark mode before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-dark-390-long.png) | ![Dark mode after](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-dark-390-long.png) |

## Screenshots on M5

Each viewport is measured in CSS pixels and captured at 2×. The short name is GPT-6. The long name is GPT-6.3 Astra (Fast).

### Light · 1440 px · short model

- [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-light-1440-short.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-light-1440-short.png`
- [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-light-1440-short.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-light-1440-short.png`

### Light · 1440 px · long model

- [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-light-1440-long.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-light-1440-long.png`
- [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-light-1440-long.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-light-1440-long.png`

### Light · 390 px · short model

- [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-light-390-short.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-light-390-short.png`
- [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-light-390-short.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-light-390-short.png`

### Light · 390 px · long model

- [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-light-390-long.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-light-390-long.png`
- [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-light-390-long.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-light-390-long.png`

### Dark · 1440 px · short model

- [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-dark-1440-short.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-dark-1440-short.png`
- [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-dark-1440-short.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-dark-1440-short.png`

### Dark · 1440 px · long model

- [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-dark-1440-long.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-dark-1440-long.png`
- [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-dark-1440-long.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-dark-1440-long.png`

### Dark · 390 px · short model

- [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-dark-390-short.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-dark-390-short.png`
- [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-dark-390-short.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-dark-390-short.png`

### Dark · 390 px · long model

- [Before](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-dark-390-long.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/before-dark-390-long.png`
- [After](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-dark-390-long.png) `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1750-project-identity-motion-design/reports/composer-footer/after-dark-390-long.png`

## Verification files on M5

On M5 the verification command was `bash /Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/run.sh after` at the recorded head. The scratch verifier loads the original measurements from the baseline.

- Stylesheet `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/specwithcode/apps/web/src/components/studio/shell/orbit.css`
- Shared queue script `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/checks.sh`
- Fixture `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/fixture-keep/composer-footer/main.tsx`
- Browser verifier `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/fixture-keep/composer-footer/verify.mjs`
- Before measurements `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/before-metrics.json`
- After measurements `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-metrics.json`
- Queue output `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-135303.log`
- Baseline output `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/before-134336.log`
- Earlier phone spacing trial `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/draft-134133.log`
- Earlier menu trial `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-134415.log`
- Earlier Grove measurement `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-134931.log`
- Unit tests `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-135303-unit.log`
- TypeScript suggestions `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-135303-types.log`
- Web build `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-135303-web.log`
- Remote push output `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/push.log`
- [Light · disabled](/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-light-disabled.png) `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-light-disabled.png`
- [Light · keyboard](/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-light-keyboard.png) `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-light-keyboard.png`
- [Light · model-open](/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-light-model-open.png) `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-light-model-open.png`
- [Dark · disabled](/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-dark-disabled.png) `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-dark-disabled.png`
- [Dark · keyboard](/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-dark-keyboard.png) `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-dark-keyboard.png`
- [Dark · model-open](/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-dark-model-open.png) `/Users/anton/.specwithcode/m5/scratch/2026-12-27-composer-footer/after-dark-model-open.png`

The fixture lives in scratch and ran in the shared verification copy. The public app pull request contains only CSS. The captures remain with this increment. No permanent test was added under the repository’s guidance for visual checks.

## Resolved during testing

The first spacing trial crowded the usage control on phones. Restoring the phone gaps fixed it. The menu trial exposed a separate colour change when focus moved into the popup. The final selector checks the open state. The verifier reported these issues during the trials.

```text
light-390-long: usage hidden
dark-390-long: usage hidden
light model lost emphasis with menu open
dark model lost emphasis with menu open
```

## Repository notice

GitHub returned this default-branch notice on push. This pull request changes CSS only.

```text
remote: GitHub found 694 vulnerabilities on anton-abyzov/persi's default branch (39 critical, 285 high, 303 moderate, 67 low). To find out more, visit:        
remote:      https://github.com/anton-abyzov/persi/security/dependabot        
```
