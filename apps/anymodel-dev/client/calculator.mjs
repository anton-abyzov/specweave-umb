import { models, estimate } from '../src/core.mjs'
import { esc } from '../site/ui.mjs'
import { by } from './account.mjs'

const price = (v) =>
  v.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  })
const digits = (n) => n.toLocaleString('en-US')
export function initCalculator() {
  const slots = ['a', 'b']
  const range = ['input', 'output', 'steps', 'runs']
  function calculate() {
    const workload = Object.fromEntries(range.map((key) => [key, by(key).valueAsNumber]))
    const output = by('estimates')
    try {
      const rows = slots.map((slot) => {
        const choice = by('rate-' + slot)
        const rates = { input: by('input-' + slot).valueAsNumber, output: by('output-' + slot).valueAsNumber }
        const cost = estimate(
          { ...workload, success: by(slot === 'a' ? 'success' : 'success-b').valueAsNumber },
          rates,
        )
        return {
          ...cost,
          label:
            choice.value === 'custom'
              ? 'Custom ' + slot.toUpperCase()
              : choice.selectedOptions[0].textContent,
        }
      })
      output.innerHTML = `<p>Per model · ${digits(rows[0].promptTokens)} input tokens and ${digits(rows[0].completionTokens)} output tokens</p>
        <div class="two">${rows.map((r) => `<div><strong>${esc(r.label)}</strong><b>${price(r.total)}</b><span>${price(r.perSuccess)} per successful task</span></div>`).join('')}</div>`
    } catch {
      output.textContent = 'Enter valid amounts. Success rates must be whole numbers from 1 to 100.'
    }
  }
  for (const slot of slots) {
    const choice = by('rate-' + slot)
    choice.onchange = () => {
      const item = models.hosted.find((m) => m.id === choice.value)
      if (item) for (const name of ['input', 'output']) by(name + '-' + slot).value = item[name]
      calculate()
    }
    for (const k of ['input', 'output'])
      by(k + '-' + slot).oninput = () => {
        choice.value = 'custom'
      }
  }
  document.querySelector('.calc').addEventListener('input', calculate)
  calculate()
}
