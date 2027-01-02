import { build } from 'esbuild'
import { copyFile, mkdir } from 'node:fs/promises'

await mkdir('dist/engine', { recursive: true })
for (const ext of ['mjs', 'wasm']) {
  const name = 'ort-wasm-simd-threaded.' + ext
  await copyFile('node_modules/onnxruntime-web/dist/' + name, 'dist/engine/' + name)
}
await build({
  entryPoints: ['client/inference.mjs'],
  outfile: 'dist/engine/inference.js',
  platform: 'browser',
  bundle: true,
  format: 'esm',
  conditions: ['onnxruntime-web-use-extern-wasm'],
  target: 'es2022',
  minify: true,
  legalComments: 'eof',
})
