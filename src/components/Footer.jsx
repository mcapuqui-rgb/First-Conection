import { site } from '../data/site.js'
export default function Footer() {
  return (
    <footer>
      <div className="w">
        <div>© 2026 First Connection · Lubango, Huíla, Angola<br />Soluções que conectam o seu negócio.</div>
        <div>
          <a href="#servicos">Serviços</a><a href="#produtos">Produtos</a><a href="#contacto">Contacto</a><br />
          <a href={site.instagram}>Instagram</a><a href={site.tiktok}>TikTok</a>
        </div>
        <div>Site desenvolvido por EmanaNet</div>
      </div>
    </footer>
  )
}
