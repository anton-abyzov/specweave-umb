# Quality gates

Run on Wed Dec 09 2026 against `http://localhost:4310` (production build, `next start`), headless Chrome, Lighthouse 13.

## Lighthouse

| Page | Form | Theme | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | INP |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | mobile | light | 100 | 100 | 100 | 100 | 0.9 s | 0 | 30 ms | n/a |
| `/` | mobile | dark | 100 | 100 | 100 | 100 | 0.9 s | 0 | 30 ms | n/a |
| `/` | desktop | light | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | n/a |
| `/` | desktop | dark | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | n/a |
| `/compare/orca/` | mobile | light | 100 | 100 | 100 | 100 | 0.9 s | 0.001 | 30 ms | n/a |
| `/compare/orca/` | mobile | dark | 100 | 100 | 100 | 100 | 0.9 s | 0.001 | 30 ms | n/a |
| `/compare/orca/` | desktop | light | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | n/a |
| `/compare/orca/` | desktop | dark | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | n/a |
| `/download/` | mobile | light | 100 | 100 | 100 | 100 | 0.9 s | 0 | 20 ms | n/a |
| `/download/` | mobile | dark | 100 | 100 | 100 | 100 | 0.9 s | 0 | 30 ms | n/a |
| `/download/` | desktop | light | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | n/a |
| `/download/` | desktop | dark | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | n/a |

INP needs a real interaction, so a lab run reports none; TBT is its lab stand-in.


## First-load JavaScript (compressed, before the load event)

| Page | Scripts | Size | GSAP |
|---|---|---|---|
| `/` | 7 | 145 kB | 27.9 kB, after the load event |
| `/compare/orca/` | 7 | 145 kB | not loaded |
| `/download/` | 7 | 145 kB | not loaded |

## Console errors and width

| Page | Width | Theme | Console errors | Sideways overflow |
|---|---|---|---|---|
| `/` | 1440 | light | 0 | 0 px |
| `/compare/orca/` | 1440 | light | 0 | 0 px |
| `/download/` | 1440 | light | 0 | 0 px |
| `/` | 1440 | dark | 0 | 0 px |
| `/compare/orca/` | 1440 | dark | 0 | 0 px |
| `/download/` | 1440 | dark | 0 | 0 px |
| `/` | 390 | light | 0 | 0 px |
| `/compare/orca/` | 390 | light | 0 | 0 px |
| `/download/` | 390 | light | 0 | 0 px |
| `/` | 390 | dark | 0 | 0 px |
| `/compare/orca/` | 390 | dark | 0 | 0 px |
| `/download/` | 390 | dark | 0 | 0 px |

## Themes

Lighthouse ran with Chrome's system theme forced: light gave canvas `rgb(248, 247, 249)`, dark gave `rgb(22, 19, 29)`.

| Step | data-theme | Canvas | data-theme when body is inserted | First painted frame | Browser bar colour | Switch icon | Saved |
|---|---|---|---|---|---|---|---|
| light system, no saved choice | none | `rgb(248, 247, 249)` |  |  | #f8f7f9 | moon |  |
| light system, switch pressed | dark | `rgb(22, 19, 29)` |  |  | rgb(22, 19, 29) | sun | dark |
| light system, dark chosen, in-app link to /compare/ | dark | `rgb(22, 19, 29)` |  |  | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, /compare/orca/ | dark | `rgb(22, 19, 29)` | dark | `rgb(22, 19, 29)` | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, /download/ | dark | `rgb(22, 19, 29)` | dark | `rgb(22, 19, 29)` | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, /de/ | dark | `rgb(22, 19, 29)` | dark | `rgb(22, 19, 29)` | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, /no-such-page/ | dark | `rgb(22, 19, 29)` | dark | `rgb(22, 19, 29)` | rgb(22, 19, 29) |  | dark |
| light system, dark saved, reload then in-app link to /compare/ | dark | `rgb(22, 19, 29)` |  |  | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, reload then in-app link to /download/ | dark | `rgb(22, 19, 29)` |  |  | rgb(22, 19, 29) | sun | dark |
| light system, switched back | light | `rgb(248, 247, 249)` |  |  | rgb(248, 247, 249) | moon | light |
| light system, switched by keyboard | dark | `rgb(22, 19, 29)` |  |  | rgb(22, 19, 29) | sun | dark |
| dark system, no saved choice | none | `rgb(22, 19, 29)` |  |  | #16131d | sun |  |
| dark system, switch pressed | light | `rgb(248, 247, 249)` |  |  | rgb(248, 247, 249) | moon | light |
| dark system, light chosen, in-app link to /compare/ | light | `rgb(248, 247, 249)` |  |  | rgb(248, 247, 249) | moon | light |
| dark system, light saved, /compare/orca/ | light | `rgb(248, 247, 249)` | light | `rgb(248, 247, 249)` | rgb(248, 247, 249) | moon | light |
| dark system, light saved, /download/ | light | `rgb(248, 247, 249)` | light | `rgb(248, 247, 249)` | rgb(248, 247, 249) | moon | light |
| dark system, light saved, /de/ | light | `rgb(248, 247, 249)` | light | `rgb(248, 247, 249)` | rgb(248, 247, 249) | moon | light |
| dark system, light saved, /no-such-page/ | light | `rgb(248, 247, 249)` | light | `rgb(248, 247, 249)` | rgb(248, 247, 249) |  | light |
| dark system, light saved, reload then in-app link to /compare/ | light | `rgb(248, 247, 249)` |  |  | rgb(248, 247, 249) | moon | light |
| dark system, light saved, reload then in-app link to /download/ | light | `rgb(248, 247, 249)` |  |  | rgb(248, 247, 249) | moon | light |
| dark system, switched back | dark | `rgb(22, 19, 29)` |  |  | rgb(22, 19, 29) | sun | dark |
| dark system, switched by keyboard | light | `rgb(248, 247, 249)` |  |  | rgb(248, 247, 249) | moon | light |
| light system, no JavaScript | none | `rgb(248, 247, 249)` |  |  |  | switch hidden |  |
| dark system, no JavaScript | none | `rgb(22, 19, 29)` |  |  |  | switch hidden |  |

Console errors during the theme steps, including in-app navigation and hydration with a saved choice: 0.

## Without JavaScript and with reduced motion (home)

- No JavaScript: 12 headings, 1589 words and 7 diagram marks are in the page.
- Reduced motion: GSAP fetched: no; layers moved on scroll: no; hidden sections: 0.

All gates pass.
