// Executar na página aberta. Retorna os textos e contornos de campos abaixo do mínimo WCAG AA.
;(() => {
  const ler = (c) => {
    if (!c.startsWith('rgb')) return null
    const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number)
    return [r, g, b, a]
  }
  const misturar = ([r, g, b, a], base) => [r, g, b].map((v, i) => v * a + base[i] * (1 - a))
  const lum = (rgb) => {
    const [r, g, b] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const razao = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
  // Compõe os fundos do elemento até a raiz, partindo do branco padrão do navegador.
  const fundoDe = (el) => {
    const camadas = []
    for (; el; el = el.parentElement) {
      const c = ler(getComputedStyle(el).backgroundColor)
      if (c) camadas.push(c)
    }
    return camadas.reduceRight((base, c) => misturar(c, base), [255, 255, 255])
  }
  const falhas = []
  let verificados = 0
  const conferir = (el, tipo, cor, fundo, min) => {
    const c = ler(cor)
    if (!c) return falhas.push({ tipo, elemento: descrever(el), motivo: `cor não lida: ${cor}` })
    for (let p = el; p; p = p.parentElement) c[3] *= Number(getComputedStyle(p).opacity)
    verificados++
    const r = razao(misturar(c, fundo), fundo)
    if (r < min && !el.matches(':disabled')) falhas.push({ tipo, elemento: descrever(el), razao: Math.floor(r * 100) / 100, min })
  }
  const descrever = (el) =>
    `${el.tagName.toLowerCase()}${el.getAttribute('class') ? '.' + el.getAttribute('class').trim().replace(/\s+/g, '.') : ''} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}"`

  for (const el of document.body.querySelectorAll('*')) {
    if (!el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue
    const e = getComputedStyle(el)
    const temTexto = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    if (temTexto || el.matches('input, select, textarea')) {
      const px = parseFloat(e.fontSize)
      const grande = px >= 24 || (px >= 18.66 && Number(e.fontWeight) >= 700)
      conferir(el, 'texto', el instanceof SVGElement ? e.fill : e.color, fundoDe(el), grande ? 3 : 4.5)
    }
    if (el.matches('input, select, textarea')) {
      const fora = fundoDe(el.parentElement)
      // Basta o contorno ou o preenchimento distinguir o campo do que está em volta.
      const borda = ler(e.borderTopColor)
      const preenchimento = razao(fundoDe(el), fora)
      if (!borda || Math.max(razao(misturar(borda, fora), fora), preenchimento) < 3)
        conferir(el, 'contorno do campo', e.borderTopColor, fora, 3)
      else verificados++
    }
  }
  return { verificados, reprovados: falhas.length, falhas }
})()
