import { models, isSensitive } from '../src/core.mjs'

// Only accept the documented OpenRouter API-key format. In particular, never
// send another vendor's credential or a general-purpose login token here.
export const isOpenRouterKey = (value) => typeof value === 'string' && /^sk-or-v1-[a-f0-9]{64}$/.test(value)

const errors = {
  401: 'OpenRouter rejected the key. Check it before trying again.',
  402: 'OpenRouter reported insufficient credit. You can compare on device for free.',
  403: 'OpenRouter declined this request. Check your provider settings.',
  404: 'No route is available at the listed rate. Choose another model.',
  408: 'The provider timed out. Check OpenRouter usage before retrying.',
  429: 'OpenRouter is rate limiting requests. Try again later.',
  502: 'The model is unavailable or returned an invalid answer. Check usage before retrying.',
  503: 'No route is available at this price with your provider settings. Try another model or wait.',
}
export async function requestModel(id, prompt, key, signal, send = fetch) {
  const item = models.hosted.find((m) => m.id === id)
  if (!item || !isOpenRouterKey(key) || isSensitive(prompt) || prompt.includes(key))
    throw new Error('Check the model, prompt and key.')
  const start = performance.now()
  let res
  try {
    res = await send('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      signal,
      redirect: 'error',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({
        model: id,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 512,
        provider: {
          max_price: { prompt: item.input, completion: item.output, request: 0 },
          allow_fallbacks: false,
        },
      }),
    })
  } catch {
    throw new Error('The provider request stopped. Check OpenRouter usage before retrying.')
  }
  if (!res.ok) throw new Error(errors[res.status] || 'OpenRouter could not complete this request.')
  const data = await res.json().catch(() => null)
  const answer = data?.choices?.[0]?.message?.content
  if (
    data?.error ||
    typeof answer !== 'string' ||
    !answer.trim() ||
    answer.length > 12000 ||
    answer.includes(key) ||
    isSensitive(answer)
  )
    throw new Error('No usable text returned. Check usage and try a different model.')
  if (data.model !== item.id && (!item.canonical || data.model !== item.canonical))
    throw new Error('The provider reported a different model. Check OpenRouter usage before retrying.')
  const finish = data.choices[0].finish_reason
  if (finish !== 'stop' && finish !== 'length')
    throw new Error('The provider did not finish this reply. Check usage before retrying.')
  const usage = data.usage || {}
  return {
    ...(finish === 'length' ? { truncated: true } : {}),
    model: id,
    text: answer,
    ms: Math.round(performance.now() - start),
    tokens:
      Number.isSafeInteger(usage.completion_tokens) && usage.completion_tokens >= 0
        ? usage.completion_tokens
        : null,
    cost: Number.isFinite(usage.cost) && usage.cost >= 0 ? usage.cost : null,
  }
}
