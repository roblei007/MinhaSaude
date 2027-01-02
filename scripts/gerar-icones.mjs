// Gera os ícones PNG do app (cruz ciano sobre fundo azul-marinho), sem dependências.
import { writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'

function bloco(tipo, dados) {
  const corpo = Buffer.concat([Buffer.from(tipo), dados])
  const saida = Buffer.alloc(corpo.length + 8)
  saida.writeUInt32BE(dados.length, 0)
  corpo.copy(saida, 4)
  saida.writeUInt32BE(crc32(corpo), corpo.length + 4)
  return saida
}

function png(lado) {
  const linhas = Buffer.alloc(lado * (lado * 3 + 1))
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      const dx = Math.abs(x / lado - 0.5)
      const dy = Math.abs(y / lado - 0.5)
      const cruz = (dx < 0.09 && dy < 0.27) || (dy < 0.09 && dx < 0.27)
      linhas.set(cruz ? [56, 214, 255] : [3, 10, 23], y * (lado * 3 + 1) + 1 + x * 3)
    }
  }
  const cabecalho = Buffer.alloc(13)
  cabecalho.writeUInt32BE(lado, 0)
  cabecalho.writeUInt32BE(lado, 4)
  cabecalho.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloco('IHDR', cabecalho),
    bloco('IDAT', deflateSync(linhas)),
    bloco('IEND', Buffer.alloc(0)),
  ])
}

for (const lado of [192, 512]) writeFileSync(`public/icone-${lado}.png`, png(lado))
