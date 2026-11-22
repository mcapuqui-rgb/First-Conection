import { useEffect, useState } from 'react'
import { getBrandLogoPath, menu } from '../data/site.js'
import useTheme from '../hooks/useTheme.js'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('inicio')
  const { toggle, isDark } = useTheme()
  const logoPath = getBrandLogoPath()

  useEffect(() => {
    const sections = ['inicio', ...menu.map(([, anchor]) => anchor.slice(1))]
      .map(id => document.getElementById(id))
      .filter(Boolean)
    const observer = new IntersectionObserver(entries => {
      const current = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (current) setActiveSection(current.target.id)
    }, { rootMargin: '-20% 0px -70% 0px' })

    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <header>
      <div className="w">
        <a className="logo" href="#inicio" aria-label="First Connection">
          <img src={logoPath} alt="" />
        </a>
        <nav className={open ? 'open' : ''}>
          {menu.map(([rotulo, ancora]) => (
            <a
              key={ancora}
              href={ancora}
              className={activeSection === ancora.slice(1) ? 'active' : ''}
              aria-current={activeSection === ancora.slice(1) ? 'location' : undefined}
              onClick={() => {
                setActiveSection(ancora.slice(1))
                setOpen(false)
              }}
            >{rotulo}</a>
          ))}
        </nav>
        <button className="btn b3 theme-btn" onClick={toggle} aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'} aria-pressed={isDark}>
          {isDark ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" /></svg>
          )}
        </button>
        <button className="btn b3 menu-btn" onClick={() => setOpen(!open)} aria-label="Abrir menu" aria-expanded={open}>☰</button>
      </div>
    </header>
  )
}
