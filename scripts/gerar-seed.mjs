// Gera seed.sql com os produtos e novidades que hoje estão em src/data/site.js.
// Uso: node scripts/gerar-seed.mjs > seed.sql
import { categorias, novidades } from '../src/data/site.js'

const q = s => `'${String(s ?? '').replace(/'/g, "''")}'`
const meses = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 }
const iso = t => {
  const m = /^(\d{1,2}) (\w{3}) (\d{4})$/.exec(t)
  return m ? `${m[3]}-${String(meses[m[2]]).padStart(2, '0')}-${m[1].padStart(2, '0')}` : new Date().toISOString().slice(0, 10)
}

const linhas = ['-- Gerado por scripts/gerar-seed.mjs']
let ordem = 0
for (const c of categorias)
  for (const a of c.artigos)
    linhas.push(`INSERT INTO produtos (categoria, nome, modelo, preco, descricao, imagem, ordem) VALUES (${q(c.id)}, ${q(a.nome)}, '', NULL, ${q(a.descricao)}, ${q(a.imagem)}, ${++ordem});`)
for (const n of novidades)
  linhas.push(`INSERT INTO novidades (data, titulo, texto) VALUES (${q(iso(n.data))}, ${q(n.titulo)}, ${q(n.texto)});`)
for (const k of ['servicos', 'sobre', 'formacao'])
  linhas.push(`INSERT OR IGNORE INTO definicoes (chave, valor) VALUES (${q(k)}, '');`)
console.log(linhas.join('\n'))
