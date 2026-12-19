# Native review follow-up

Gemini 4 Neon on Antigravity reviewed [#1873](https://github.com/anton-abyzov/persi/pull/1873) at `54fde61b6373188876ec326c228e7026238d35f6` after the Copilot High attempt exhausted its quota. It returned **ship** with a medium and a low finding. Both were reproducible in the source. The verdict covers the earlier head only.

## First click after a transition

The helper saved the previous click refusal before checking a fresh button-down. It could therefore post an allowed press at the old point. The handler now reads the permission first and clamps only a cleanup release. Native tests cover press and release coordinates with both values of the refusal flag.

## Delayed status check

The delayed-poll test reproduced this failure before the change.

```text
FAIL line 798: a late unlocked reading cannot prove success in time or count as still locked
gate tests: 759 of 760 passed
```

The reviewer proposed accepting any unlocked reading until the hard timeout. AC-61 requires a positive observation no later than 5 seconds after Return. The correction keeps that deadline. A later unlocked reading reports `not_lock_screen`, which does not increment the device failure counter. The separate gate transition still informs the host. Tests cover readings at 4.999, 5 and 5.003 seconds, as well as a Mac still locked at the deadline.

## Evidence

The helper at `3b6daa5abbf59dd9146370bfc4f101940029e951` and the integrated head at `2f42daf4278abcd534da0beb3de92647d056e366` both passed 760 of 760 native checks. A separate evidence run overlapped a branch switch and stopped because Swift detected that its input had changed. [The repeat on a stable checkout passed](./task-T-24.txt).

| Pull request | Updated head |
|---|---|
| [#1873](https://github.com/anton-abyzov/persi/pull/1873) | `3b6daa5abbf59dd9146370bfc4f101940029e951` |
| [#1874](https://github.com/anton-abyzov/persi/pull/1874) | `217f8db0d33cf3111e7015fa46943e4a1effa12e` |
| [#1875](https://github.com/anton-abyzov/persi/pull/1875) | `412366bb0cfff84890d9070c45de0e2ed71cf231` |
| [#1876](https://github.com/anton-abyzov/persi/pull/1876) | `2f42daf4278abcd534da0beb3de92647d056e366` |
