import { useState } from 'react'
import { getBrandLogoPath, menu } from '../data/site.js'
import useTheme from '../hooks/useTheme.js'
import Button from './Button.jsx'

export default function Header() {
  const [open, setOpen] = useState(false)
  const { toggle } = useTheme()
  const logoPath = getBrandLogoPath()
  return (
    <header>
      <div className="w">
        <a className="logo" href="#inicio" aria-label="First Connection">
          <img src={logoPath} alt="" />
        </a>
        <nav className={open ? 'open' : ''}>
          {menu.map(([rotulo, ancora]) => (
            <a key={ancora} href={ancora} onClick={() => setOpen(false)}>{rotulo}</a>
          ))}
        </nav>
        <button className="btn b3" onClick={toggle} aria-label="Alternar modo escuro">◐</button>
        <Button href="#contacto" className="btn b1 cta">Pedir orçamento</Button>
        <button className="btn b3 menu-btn" onClick={() => setOpen(!open)} aria-label="Abrir menu" aria-expanded={open}>☰</button>
      </div>
    </header>
  )
}
