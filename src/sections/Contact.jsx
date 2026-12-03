import { useState } from 'react'
import { site, opcoesServico } from '../data/site.js'
import { waLink } from '../utils/whatsapp.js'
import Section from '../components/Section.jsx'
import Card from '../components/Card.jsx'

export default function Contact() {
  const [estado, setEstado] = useState('')
  const enviar = e => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(e.target))
    if (!d.nome.trim() || !d.telefone.trim() || !d.servico || !d.mensagem.trim()) {
      setEstado('Preencha nome, telefone, serviço e mensagem.')
      return
    }
    const texto = `Olá, sou ${d.nome} (${d.telefone}${d.email ? ', ' + d.email : ''}).\nServiço: ${d.servico}\n${d.mensagem}`
    setEstado('Quase lá: vamos abrir o WhatsApp para enviar o seu pedido.')
    window.open(waLink(texto), '_blank', 'noopener')
  }
  return (
    <Section id="contacto" alt titulo="Peça o seu orçamento" subtitulo="Descreva o que precisa e respondemos com uma proposta.">
      <div className="contact">
        <form onSubmit={enviar} noValidate>
          <div className="two">
            <label>Nome<input name="nome" required autoComplete="name" /></label>
            <label>Telefone<input name="telefone" type="tel" required autoComplete="tel" /></label>
          </div>
          <label>E-mail (opcional)<input name="email" type="email" autoComplete="email" /></label>
          <label>Serviço pretendido
            <select name="servico" required defaultValue="">
              <option value="">Escolher…</option>
              {opcoesServico.map(o => <option key={o}>{o}</option>)}
            </select>
          </label>
          <label>Mensagem<textarea name="mensagem" required /></label>
          <button className="btn b1" type="submit">Enviar pedido</button>
          <div className="status" role="status">{estado}</div>
        </form>
        <div className="cards">
          <a href={waLink()}><Card><small>WhatsApp</small><b>{site.telefone}</b></Card></a>
          <a href={site.telefoneLink}><Card><small>Telefone</small><b>{site.telefone}</b></Card></a>
          <a href={`mailto:${site.email}`}><Card><small>E-mail</small><b>{site.email}</b></Card></a>
          <a href={site.mapa}><Card><small>Loja · ver no mapa</small><b>{site.morada}</b></Card></a>
        </div>
      </div>
      <div className="contact-map">
        <h3>Encontre-nos no mapa</h3>
        <iframe
          src={site.mapaEmbed}
          title="Localização da First Connection no Google Maps"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </Section>
  )
}
