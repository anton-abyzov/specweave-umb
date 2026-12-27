# Quality gates

Run on Wed Dec 09 2026 against `http://localhost:4310` (production build, `next start`), headless Chrome, Lighthouse 13.

## Lighthouse

| Page | Form | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | INP |
|---|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 0 ms | n/a |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | n/a |
| `/compare/orca/` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0.001 | 0 ms | n/a |
| `/compare/orca/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms | n/a |

INP needs a real interaction, so a lab run reports none; TBT is its lab stand-in.


## First-load JavaScript (compressed, before the load event)

| Page | Scripts | Size | GSAP |
|---|---|---|---|
| `/` | 7 | 145 kB | 27.9 kB, after the load event |
| `/compare/orca/` | 7 | 145 kB | not loaded |
| `/download/` | 7 | 145 kB | not loaded |

## Console errors and width

| Page | Width | Console errors | Sideways overflow |
|---|---|---|---|
| `/` | 1440 | 0 | 0 px |
| `/compare/orca/` | 1440 | 0 | 0 px |
| `/download/` | 1440 | 0 | 0 px |
| `/` | 390 | 0 | 0 px |
| `/compare/orca/` | 390 | 0 | 0 px |
| `/download/` | 390 | 0 | 0 px |

## Without JavaScript and with reduced motion (home)

- No JavaScript: 12 headings, 1589 words and 7 diagram marks are in the page.
- Reduced motion: GSAP fetched: no; layers moved on scroll: no; hidden sections: 0.

All gates pass.
