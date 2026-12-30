// Contraste WCAG 2.x, sem dependências.
// Uso: node contraste.mjs <frente> <fundo> [min]   ou   node contraste.mjs pares.json
import { readFileSync } from 'node:fs'

const NOMES = { white: '#fff', black: '#000' }

function ler(cor) {
  const c = NOMES[cor.trim().toLowerCase()] ?? cor.trim().toLowerCase()
  if (/^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.test(c)) {
    let h = c.slice(1)
    if (h.length < 5) h = [...h].map((x) => x + x).join('')
    const n = h.match(/../g).map((x) => parseInt(x, 16))
    return [n[0], n[1], n[2], n.length === 4 ? n[3] / 255 : 1]
  }
  const m = c.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/)
  if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[4] / (m[5] ? 100 : 1)]
  throw new Error(`Cor não reconhecida: "${cor}" (use hex ou rgb/rgba)`)
}

const misturar = ([r, g, b, a], base) => [r, g, b].map((v, i) => v * a + base[i] * (1 - a))

function luminancia(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contraste({ frente, fundo, opacidade = 1 }) {
  const camadas = [fundo].flat().map(ler)
  if (camadas.at(-1)[3] < 1) throw new Error('A última camada do fundo precisa ser opaca')
  const base = camadas.reduceRight((abaixo, camada) => misturar(camada, abaixo), [0, 0, 0])
  const [r, g, b, a] = ler(frente)
  const [x, y] = [luminancia(misturar([r, g, b, a * opacidade], base)), luminancia(base)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

const [arg1, arg2, arg3] = process.argv.slice(2)
if (!arg1) {
  console.error('Uso: node contraste.mjs <frente> <fundo> [min] | node contraste.mjs pares.json')
  process.exit(2)
}
const pares = arg2
  ? [{ nome: `${arg1} sobre ${arg2}`, frente: arg1, fundo: arg2, min: arg3 ? Number(arg3) : undefined }]
  : JSON.parse(readFileSync(arg1, 'utf8'))

let reprovados = 0
for (const par of pares) {
  const min = par.min ?? 4.5
  const razao = contraste(par)
  const situacao = razao >= min ? 'ok     ' : par.isento ? 'isento ' : 'REPROVA'
  if (situacao === 'REPROVA') reprovados++
  // Trunca em vez de arredondar: 4,497 não pode aparecer como 4,50.
  console.log(`${situacao} ${(Math.floor(razao * 100) / 100).toFixed(2)}:1 (mín. ${min}) ${par.nome}`)
}
console.log(`\n${pares.length} pares, ${reprovados} reprovados`)
process.exit(reprovados ? 1 : 0)
