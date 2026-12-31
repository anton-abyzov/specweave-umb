// A dedicated, disposable worker. No app cookies, API keys, telemetry or server-side inference.
import { env, pipeline } from '@huggingface/transformers'
import { models } from '../src/core.mjs'

env.allowLocalModels = false
env.useWasmCache = false
const wasm = env.backends.onnx.wasm
wasm.numThreads = 1
wasm.wasmPaths = {
  mjs: new URL('./ort-wasm-simd-threaded.mjs', self.location.href).href,
  wasm: new URL('./ort-wasm-simd-threaded.wasm', self.location.href).href,
}
let busy = false
self.onmessage = async ({ data }) => {
  if (busy) return
  busy = true
  const item = models.local.find((m) => m.id === data.id)
  let generate
  try {
    if (
      !item ||
      !Array.isArray(data.prompts) ||
      data.prompts.length > 10 ||
      !data.prompts.every((p) => typeof p === 'string' && p.trim() && p.length <= 1200)
    )
      throw new RangeError()
    let last = -1
    generate = await pipeline('text-generation', item.id, {
      device: 'wasm',
      dtype: 'q8',
      revision: item.revision,
      progress_callback: (event) => {
        if (event.status === 'progress' && event.file?.endsWith('.onnx') && event.loaded) {
          const mb = Math.floor(event.loaded / 1e6)
          if (mb !== last) self.postMessage({ stage: 'download', mb: (last = mb) })
        }
      },
    })
    const rows = []
    for (const prompt of data.prompts) {
      self.postMessage({ stage: 'generate', index: rows.length })
      const start = performance.now()
      const [answer] = await generate([{ role: 'user', content: prompt }], {
        max_new_tokens: 128,
        do_sample: false,
      })
      const ms = Math.round(performance.now() - start)
      const text = answer.generated_text.at(-1)?.content
      if (typeof text !== 'string' || !text.trim()) throw new Error('No text')
      rows.push({ model: item.id, text, ms, tokens: null, cost: null })
    }
    self.postMessage({ stage: 'complete', rows })
  } catch (err) {
    // Do not emit stack traces, URLs, raw Hub responses or user inputs.
    self.postMessage({ stage: 'failed', reason: err?.name === 'RangeError' ? 'size' : 'load' })
  } finally {
    await generate?.dispose()
    self.close()
  }
}
