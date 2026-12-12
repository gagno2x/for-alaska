// Lists which character illustrations are present in public/gojo.
import { existsSync, readFileSync } from 'node:fs'
const dir = 'public/gojo/'
const m = JSON.parse(readFileSync(dir + 'manifest.json', 'utf8'))
const rows = [...Object.entries(m.files), ...m.removing.map((f, i) => [`removing #${i + 1}`, f])]
let missing = 0
for (const [slot, file] of rows) {
  const ok = existsSync(dir + file)
  if (!ok) missing++
  console.log(`${ok ? '✔' : '✘'}  ${slot.padEnd(14)} ${file}`)
}
console.log(missing ? `\nНе хватает: ${missing}. Недостающие слоты заменятся ближайшими.` : '\nВсе иллюстрации на месте.')
if (!existsSync(dir + m.files.blindfold)) console.log('Нет базовой картинки — сайт покажет запасного персонажа.')
