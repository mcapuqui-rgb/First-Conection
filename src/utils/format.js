export const formatPreco = p =>
  p == null || p === '' ? 'Sob consulta' : `${Number(p).toLocaleString('pt-PT')} Kz`

// Aceita datas ISO (2026-11-04) e devolve "4 de nov. de 2026"; outros textos ficam como estão.
export function formatData(d) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(d || '')) {
    const [a, m, dia] = d.split('-').map(Number)
    return new Date(a, m - 1, dia).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' })
  }
  return d || ''
}
