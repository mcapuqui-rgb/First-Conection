import { site } from '../data/site.js'
import { waLink } from '../utils/whatsapp.js'
import WhatsAppIcon from './WhatsAppIcon.jsx'

export default function Footer() {
  return (
    <footer>
      <div className="w footer-content">
        <p>© 2026 First Connection · Lubango, Huíla, Angola<br />Tecnologia, conectividade e segurança.</p>
        <nav className="footer-nav" aria-label="Navegação do rodapé">
          <a href="#servicos">Serviços</a>
          <a href="#produtos">Produtos</a>
          <a href="#contacto">Contacto</a>
        </nav>
        <div className="footer-social" aria-label="Contactos e redes sociais">
          <a className="footer-contact" href={waLink('Olá, vim pelo site da First Connection e gostaria de pedir um orçamento.')} target="_blank" rel="noopener noreferrer" aria-label="Contactar a First Connection pelo WhatsApp">
            <WhatsAppIcon /><span>WhatsApp</span>
          </a>
          <a href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8z" /></svg>
          </a>
          <a href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <img src="/instagram.png" alt="" />
          </a>
          <a href={site.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.6 8.3a7.1 7.1 0 0 1-4.3-1.5v7.4a6.1 6.1 0 1 1-5.3-6v3.2a2.9 2.9 0 1 0 2.1 2.8V2h3.2a4 4 0 0 0 4.3 3.4v2.9Z" /></svg>
          </a>
        </div>
        <a href="https://emananet.mcapuqui-0ad.workers.dev/" target="_blank" rel="noopener noreferrer" aria-label="Visitar o site da EmanaNet">
          <p>Site desenvolvido por </p>
           <img className="footer-credit" src="/emananet-logo.png" alt="EmanaNet" />
        </a>
       
      </div>
    </footer>
  )
}
