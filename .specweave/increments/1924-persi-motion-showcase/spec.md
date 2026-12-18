# 1924 Private Persi motion showcase and recording guide

## Problem

Anton needs an original product film with a shot-level plan he can record. The reference is a founder film intercut with fast graphics. The proof, measurements and installation steps need to belong to Persi.

## Scope

Build a private film, motion source, reference analysis, recording script and installation and render guide. Use local assets, read-only sources and genuine app footage. Exclude account and infrastructure changes, public releases, new spend and copied reference assets.

## Acceptance Criteria

- [ ] AC-01: The edit map accounts for the reference from its opening frame to the final URL, including each graph, transition and presenter setup, with a source record and an original Persi counterpart.
- [ ] AC-02: A playable 4:3 private preview contains real Persi captures, original motion and attributable chart values. The video and audio decode, and a visual check covers the edit.
- [ ] AC-03: A reproducible recording and delivery guide includes timed narration, personal capture instructions, verified installation and deployment routes, render commands and limitations.

## Approach

Measure the public reference locally. Select privacy-safe product footage and compute the chart from recorded evidence. Keep media and editable files private in the increment reports. Check the film against the timing map, current product sources and the release workflow.

## Decisions

### Defaulted

- Mirror the reference frame rate and duration. Replace presenter shots with product-led visuals until Anton records his own takes.
- Use English, local production tools and an original soundtrack. Keep the reference and any nonpublic input out of the delivery bundle.

## Tasks

### T-01 Measure the reference and check sources
- AC: AC-01 | Files: .specweave/increments/1924-persi-motion-showcase/reports/research/ | Test: cd .specweave/increments/1924-persi-motion-showcase/reports/research && shasum -a 256 -c sources.sha256

### T-02 Render and inspect the private cut
- AC: AC-02 | Files: .specweave/increments/1924-persi-motion-showcase/reports/film/, .specweave/increments/1924-persi-motion-showcase/reports/out/, .specweave/increments/1924-persi-motion-showcase/reports/qa/ | Test: cd .specweave/increments/1924-persi-motion-showcase/reports/out && shasum -a 256 -c delivery.sha256 && ffmpeg -v error -xerror -i Persi.mp4 -f null -

### T-03 Deliver the script and operator guide
- AC: AC-03 | Files: .specweave/increments/1924-persi-motion-showcase/reports/guide/, .specweave/increments/1924-persi-motion-showcase/reports/Watch.html | Test: cd .specweave/increments/1924-persi-motion-showcase/reports/guide && shasum -a 256 -c guide.sha256

### T-04 Align the installation insert with the verified release instructions
- AC: AC-02, AC-03 | Files: .specweave/increments/1924-persi-motion-showcase/reports/film/, .specweave/increments/1924-persi-motion-showcase/reports/out/, .specweave/increments/1924-persi-motion-showcase/reports/guide/, .specweave/increments/1924-persi-motion-showcase/reports/Watch.html, .specweave/increments/1924-persi-motion-showcase/reports/qa/ | Test: cd .specweave/increments/1924-persi-motion-showcase/reports && python3 -I qa/validate.py && (cd out && shasum -a 256 -c delivery.sha256) && (cd guide && shasum -a 256 -c guide.sha256)
