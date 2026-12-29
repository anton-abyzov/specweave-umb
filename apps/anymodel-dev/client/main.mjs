import { initComparison } from './compare.mjs'
import { initAccount, notify, by } from './account.mjs'
import { initCalculator } from './calculator.mjs'
import { captured } from '../src/core.mjs'
const page = document.body.dataset.page
if (page === 'compare') initComparison()
if (page === 'calculator') initCalculator()
void initAccount()

if (by('cite')) {
  by('cite').onclick = async () => {
    const reference = [
      'EasyChamp Inc.',
      document.querySelector('main h1').textContent,
      'AnyModel.dev, measured ' + captured + '.',
      document.querySelector('link[rel=canonical]').href,
    ].join(' ')
    try {
      await navigator.clipboard.writeText(reference)
      notify('Citation copied.')
    } catch {
      by('citation-text').hidden = false
      by('citation-text').value = reference
      by('citation-text').select()
      notify('Select and copy the citation below.')
    }
  }
}
