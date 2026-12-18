# Persi pause challenge YouTube film

## Problem

A product film can look polished without showing that the agent or output actually works. Anton wants a private YouTube candidate where viewers experience a result and see its origin in the shipping app.

## Scope

Analyze the supplied public reference and build an original interactive timing challenge. Use Persi's real preview, recorded actions and an independently checkable result. Deliver an original 16:9 film, title, thumbnail, captions and phone preview. Keep the earlier showcase untouched. Exclude publishing, scheduling, new paid generation, production changes and access to live user data.

## Acceptance Criteria

- [ ] AC-01: The reference brief checks the actual thumbnail and title, decoded picture and audio, pacing and opening. It distinguishes observations from creative choices and contains no borrowed production assets.
- [ ] AC-02: A new playable one-tap challenge is exercised in a real Persi workflow, with headless recordings or captures of product and output, narrow-screen evidence and reproducible checks of the result.
- [ ] AC-03: The private finished film opens on an observable result and includes the verified workflow. The YouTube and phone versions play. Sound, readable text, privacy, title and thumbnail have been checked.

## Approach

Keep the reference in private scratch. Use a new interactive page, first-party controls and sample inputs. Record the real output in Persi and cut it to a local score and a new read. Verify the final files and keep all media in the private reports folder.

## Decisions

### Defaulted

- Use an English horizontal master. Make the pause button part of the story so the viewer can try the challenge during playback.
- Use local production and the supplied brand assets. Use no replica of a real person's likeness or voice. The public release decision is separate from this private work.

## Tasks

### T-01 Analyze the source and define proof
- AC: AC-01 | Files: .specweave/increments/1927-persi-pause-challenge-film/reports/research/ | Test: cd .specweave/increments/1927-persi-pause-challenge-film/reports/research && shasum -a 256 -c sources.sha256

### T-02 Build the game and record real product proof
- AC: AC-02 | Files: .specweave/increments/1927-persi-pause-challenge-film/reports/game/, .specweave/increments/1927-persi-pause-challenge-film/reports/qa/ | Test: cd .specweave/increments/1927-persi-pause-challenge-film/reports && shasum -a 256 -c qa/proof.sha256

### T-03 Produce and verify the finished film
- AC: AC-03 | Files: .specweave/increments/1927-persi-pause-challenge-film/reports/film/, .specweave/increments/1927-persi-pause-challenge-film/reports/out/, .specweave/increments/1927-persi-pause-challenge-film/reports/qa/, .specweave/increments/1927-persi-pause-challenge-film/reports/Watch.html | Test: cd .specweave/increments/1927-persi-pause-challenge-film/reports/out && shasum -a 256 -c delivery.sha256
