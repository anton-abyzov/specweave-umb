# Quality gates

Run on Wed Dec 09 2026 against `http://localhost:4310` (production build, `next start`), headless Chrome, Lighthouse 13.

## Lighthouse

| Page | Form | Theme | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | INP |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | mobile | light | 98 | 100 | 100 | 100 | 2.3 s | 0 | 20 ms | n/a |
| `/` | mobile | dark | 98 | 100 | 100 | 100 | 2.3 s | 0 | 20 ms | n/a |
| `/` | desktop | light | 100 | 100 | 100 | 100 | 0.6 s | 0 | 0 ms | n/a |
| `/` | desktop | dark | 100 | 100 | 100 | 100 | 0.6 s | 0 | 0 ms | n/a |
| `/compare/orca/` | mobile | light | 100 | 100 | 100 | 100 | 1.1 s | 0.001 | 50 ms | n/a |
| `/compare/orca/` | mobile | dark | 100 | 100 | 100 | 100 | 1.1 s | 0.001 | 20 ms | n/a |
| `/compare/orca/` | desktop | light | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | n/a |
| `/compare/orca/` | desktop | dark | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | n/a |
| `/download/` | mobile | light | 100 | 100 | 100 | 100 | 1.1 s | 0 | 40 ms | n/a |
| `/download/` | mobile | dark | 100 | 100 | 100 | 100 | 1.1 s | 0 | 40 ms | n/a |
| `/download/` | desktop | light | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | n/a |
| `/download/` | desktop | dark | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms | n/a |

INP needs a real interaction, so a lab run reports none; TBT is its lab stand-in.


## First-load JavaScript (compressed, before the load event)

| Page | Scripts | Size | GSAP |
|---|---|---|---|
| `/` | 7 | 144.7 kB | 27.9 kB, after the load event |
| `/compare/orca/` | 7 | 144.7 kB | not loaded |
| `/download/` | 7 | 144.7 kB | not loaded |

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

Lighthouse ran with Chrome's system theme forced: light gave canvas `#f8f7f9`, dark gave `#16131d`.

| Step | data-theme | Canvas | data-theme when body is inserted | First painted frame | Browser bar colour | Switch icon | Saved |
|---|---|---|---|---|---|---|---|
| light system, no saved choice | none | `#f8f7f9` |  |  | #f8f7f9 | moon |  |
| light system, switch pressed | dark | `#16131d` |  |  | rgb(22, 19, 29) | sun | dark |
| light system, dark chosen, in-app link to /compare/ | dark | `#16131d` |  |  | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, / | dark | `#16131d` | dark | `#16131d` | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, /compare/orca/ | dark | `#16131d` | dark | `#16131d` | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, /download/ | dark | `#16131d` | dark | `#16131d` | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, /de/ | dark | `#16131d` | dark | `#16131d` | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, /de/download/ | dark | `#16131d` | dark | `#16131d` | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, /no-such-page/ | dark | `#16131d` | dark | `#16131d` | rgb(22, 19, 29) |  | dark |
| light system, dark saved, reload then in-app link to /compare/ | dark | `#16131d` |  |  | rgb(22, 19, 29) | sun | dark |
| light system, dark saved, reload then in-app link to /download/ | dark | `#16131d` |  |  | rgb(22, 19, 29) | sun | dark |
| light system, switched back on the home page | light | `#f8f7f9` |  |  | rgb(248, 247, 249) | moon | light |
| light system, switched by keyboard | dark | `#16131d` |  |  | rgb(22, 19, 29) | sun | dark |
| dark system, no saved choice | none | `#16131d` |  |  | #16131d | sun |  |
| dark system, switch pressed | light | `#f8f7f9` |  |  | rgb(248, 247, 249) | moon | light |
| dark system, light chosen, in-app link to /compare/ | light | `#f8f7f9` |  |  | rgb(248, 247, 249) | moon | light |
| dark system, light saved, / | light | `#f8f7f9` | light | `#f8f7f9` | rgb(248, 247, 249) | moon | light |
| dark system, light saved, /compare/orca/ | light | `#f8f7f9` | light | `#f8f7f9` | rgb(248, 247, 249) | moon | light |
| dark system, light saved, /download/ | light | `#f8f7f9` | light | `#f8f7f9` | rgb(248, 247, 249) | moon | light |
| dark system, light saved, /de/ | light | `#f8f7f9` | light | `#f8f7f9` | rgb(248, 247, 249) | moon | light |
| dark system, light saved, /de/download/ | light | `#f8f7f9` | light | `#f8f7f9` | rgb(248, 247, 249) | moon | light |
| dark system, light saved, /no-such-page/ | light | `#f8f7f9` | light | `#f8f7f9` | rgb(248, 247, 249) |  | light |
| dark system, light saved, reload then in-app link to /compare/ | light | `#f8f7f9` |  |  | rgb(248, 247, 249) | moon | light |
| dark system, light saved, reload then in-app link to /download/ | light | `#f8f7f9` |  |  | rgb(248, 247, 249) | moon | light |
| dark system, switched back on the home page | dark | `#16131d` |  |  | rgb(22, 19, 29) | sun | dark |
| dark system, switched by keyboard | light | `#f8f7f9` |  |  | rgb(248, 247, 249) | moon | light |
| light system, no JavaScript, / | none | `#f8f7f9` |  |  |  | switch hidden |  |
| light system, no JavaScript, /compare/orca/ | none | `#f8f7f9` |  |  |  | switch hidden |  |
| dark system, no JavaScript, / | none | `#16131d` |  |  |  | switch hidden |  |
| dark system, no JavaScript, /compare/orca/ | none | `#16131d` |  |  |  | switch hidden |  |

Console errors during the theme steps, including in-app navigation and hydration with a saved choice: 0.

## Home page stage

With motion allowed. The first frame is in the server HTML; the engine and GSAP load after the page is idle.

| Width | Theme | Layout at first paint | Engine started | First frame removed | Beats whose copy shows at its stop | Stylesheets | Layout shift on start |
|---|---|---|---|---|---|---|---|
| 1440 | light | stage | yes | yes | 9 of 9 | its own only | 0.0000 |
| 1440 | dark | stage | yes | yes | 9 of 9 | its own only | 0.0000 |
| 390 | light | stage | yes | yes | 9 of 9 | its own only | 0.0000 |
| 390 | dark | stage | yes | yes | 9 of 9 | its own only | 0.0000 |

## Home page without JavaScript and with reduced motion

- No JavaScript: 9 headings, 476 words and 8 of 8 stills are in the page; the stage is not shown.
- Reduced motion: GSAP fetched: no; stage layout: off; hidden copy blocks: 0; stills shown: 8; stage images fetched: 0.

All gates pass.
