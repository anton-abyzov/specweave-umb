# game-pilot

Lets an AI model play a console game that is streaming to a Mac window. It watches only the game window, keeps one model session open, and sends short held controller actions through [NoCouch](https://github.com/anton-abyzov/nocouch)'s `nocouchctl`.

It needs no installs beyond what is already on the Mac: the system Python, the `codex` command signed in to a ChatGPT plan, and Xcode Command Line Tools (to build the small window-capture helper on first run). It never reads an API key.

## How fast it is

Measured on January 1, 2027 on an M4 Max with recorded GTA 6 frames:

| Step | Time |
|---|---|
| Window still (512 px wide) | about 0.03 to 0.1 s |
| One model decision (`gpt-6.1-terra`, Fast tier, low effort) | about 2.7 s |
| Gap between decisions, 3 in flight | about 1.2 s |
| Gap between decisions, 4 in flight | about 0.7 s |

Measured the same day on the real PS5 (GTA 6, M5 Max, NoCouch, 6 takes of about 55 s, walking at night):

| Step | Time |
|---|---|
| Window still on M5 | 0.23 to 0.44 s |
| One model decision | about 2.2 s |
| Gap between decisions, 3 in flight | 0.76 to 0.86 s |
| Gap between decisions, 4 in flight | 0.72 to 0.73 s |
| Decisions that sent input | 53 of 59 (take 6) |
| Command to visible motion | 257 ms for a camera flick, about 440 ms to start walking |

A fourth decision in flight gains almost nothing on the real console, because stills are taken one at a time. Keep 3.

Each decision still acts on a picture that is 2.2 to 2.7 s old. That suits walking, slow driving and menus. It does not suit combat or fast driving. The earlier one-command-per-frame setup took about 5 s per decision.

## Run it

On the Mac that streams the console:

1. Open NoCouch and start the stream. In NoCouch, Settings > Controls, turn on **Allow local control** and **Keep controllers working when NoCouch is in the background**.
2. Put the game where you want the AI to start. Take your hands off the controller.
3. Try it without touching the console first:

   ```
   cd apps/game-pilot
   /usr/bin/python3 -m game_pilot.pilot --source window:NoCouch --dry-run --seconds 20 --report
   ```

   The first line names the window it watches. The first run asks for Screen Recording permission for the app you run it from (Terminal or Persi). Allow it and run again.
4. Run it for real:

   ```
   /usr/bin/python3 -m game_pilot.pilot --source window:NoCouch --seconds 60 \
     --workers 3 --goal "Walk along the sidewalk, keep away from cars and people" --log ~/game-pilot.jsonl --report
   ```

   The start line should read `game-pilot: watching NoCouch | NoCouch`. Keep the NoCouch window open and on screen. Moving it does not stop the run; stop with Ctrl-C or the stop file.

**Stop it:** press Ctrl-C, or from another window run the `touch ...game-pilot.stop` command that the start line prints. Every stop ends the actions in flight and releases all controls.

## Options

| Flag | Default | Meaning |
|---|---|---|
| `--source` | required | `window:<app or title>` or `video:<file>` (replays a recording, for testing) |
| `--goal` | walk forward | What the model should try to do |
| `--seconds` | 60 | Time limit, at most 900 |
| `--workers` | 3 | Decisions in flight, 1 to 4. More means a shorter gap and more plan usage |
| `--models` | `gpt-6.1-terra,gpt-6.2-sol,gpt-6-luna` | Tried in order when one hits a usage limit |
| `--tier` | `fast` | Codex speed tier; `default` turns it off |
| `--width` | 512 | Width of the frame sent to the model |
| `--stale` | 4.0 | A decision older than this many seconds is dropped (at most 30) |
| `--allow` | none | Guarded controls to allow: `options,create,ps,touchpad` |
| `--overlap` | off | Let a new plan's holds overlap the previous plan's. By default a new plan ends the previous plan's holds first |
| `--dry-run` | off | Print commands, send nothing |
| `--log` | none | One JSON line per decision with capture, decision and age times. At the end of the run, one line per command sent (`command`, `t_start`, `t_end`, `rc`, `ended_by`) |

## Safety limits

- PS, Create, Options and the touchpad are never pressed unless you name them with `--allow`, so the model cannot open the console menu or the store by itself.
- A hold lasts at most 1.5 s. A plan has at most 3 actions.
- A decision made from a frame older than `--stale`, or older than the plan already in use, is dropped.
- When the model answers "wait" (a menu, a map, a loading screen), everything held is released.
- The window is chosen by app name first, then by title, and the start line prints which window it watches. Check it says NoCouch.
- The run ends at its time limit, on Ctrl-C, when the stop file appears, after 5 failures in a row (failed captures count, for example a closed window or a different app under the same name), or when every model refuses on a usage limit.

## Tests

```
cd apps/game-pilot
/usr/bin/python3 -m unittest discover -s tests
/usr/bin/python3 -m game_pilot.frames --self-test Finder
```

## Not tested on the console

Driving, daylight, the usage-limit model fallback, the release on a "wait" answer and the stop on a window change ran only in unit tests and offline replay. One live take lost 8 decisions in a row (23.6 s standing still) to a `403` from the model service; it did not repeat and the cause is not known.
