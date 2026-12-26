# How to read the startup trace

Read the User Timing entries on a real visit. Keep the browser, cold cache state, viewport, device scale, graphics adapter, backend, quality, power mode and host CPU samples with every comparison. Leave screenshot readback outside the timing window.

| Entry | What it measures |
|---|---|
| `tb:decode` | Wall time after a response body arrives. The format and success flag distinguish GLTF parsing, KTX2 transcoding, ordinary images and shared WebP. GLTF parsing can include nested downloads and decoding. |
| `tb:materials` | Time left waiting for the material library at the warm-up barrier. The library still has its existing timeout. |
| `tb:compile` | One backend pipeline creation. Group by pass, target and material. `submitMs` is elapsed time through the synchronous call. With `async` set, the interval runs to JS promise settlement. On synchronous paths the driver may do additional work on the first real draw. |
| `tb:pass` | Elapsed time in synchronous code within a map probe or hidden warm-up draw. Some calls nest and some driver waits occur later. |
| `tb:maps` | Submission and subsequent promise wait per one-time map group. Actual texture draws are still required. |
| `tb:round` | Each hidden round and WebGL replay, with submission, wait and promise count. The first nine directed poses include Heron Light and the handover on the tender. |
| `tb:quality` | Backend, initial tier, desktop input detection, explicit selection and effect settings. `tb.ctx.render.pace()` gives the current scale separately. |
| `tb:title:drawn` | The first directed frame has returned from rendering. This cannot prove presentation by the compositor. |
| `tb:menu:interactive` | The game removed its input shield and advertised readiness with the title handler installed. Verify with a visible directed frame and a successful change of focus. Time first movement separately. |
| `tb:distant:begin` | Two animation callbacks after readiness, the idle queue can start the remaining distance levels. Check network requests and stalls during play. |

Do not sum overlapping intervals. A delayed event loop also delays promise callbacks. Driver-only shader time and physical display latency need separate evidence. A visit on SwiftShader cannot establish accelerated M5 performance.
