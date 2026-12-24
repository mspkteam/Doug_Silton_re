// Adventure > Countries Traveled: adds Albania, India, Monaco and Slovenia (client's list, 2026-12-24). Visit counts and flags are kept.
// Run: npx sanity exec scripts/updateCountries.ts --with-user-token [-- --write]
import {readFileSync} from 'node:fs'
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-02-19'})
type Any = Record<string, any>
const find = (n: any): Any | undefined => {
  if (Array.isArray(n)) return n.map(find).find(Boolean)
  if (n && typeof n === 'object') return n._key === '58813f0' ? n : Object.values(n).map(find).find(Boolean)
}
async function run() {
  const doc = await client.getDocument('wp-page-3549')
  const block = find(doc?.sections)
  if (!doc || !block) throw new Error('block not found')
  const [head, list, coming] = block.content
  if (block.content.length !== 3 || !head.children[0].text.includes('82 as of') || !coming.children[0].text.startsWith('Coming up')) throw new Error('content changed since this script was written')
  head.children[0].text = 'Countries (Alphabatized) I have visited: 87 as of December 2026'
  list.children[0].text = JSON.parse(readFileSync('../data/cache/qa/countries.json', 'utf8'))
  block.content = [head, list] // India moved from "Coming up" into the list
  console.log(head.children[0].text, '|', list.children[0].text.split('\n').length, 'entries')
  if (process.argv.includes('--write')) {
    await client.patch(doc._id).ifRevisionId(doc._rev).set({sections: doc.sections}).commit()
    console.log('written')
  }
}
run().catch((e) => {
  console.error(e)
  process.exit(1)
})
