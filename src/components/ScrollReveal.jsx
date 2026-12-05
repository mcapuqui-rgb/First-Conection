import { useEffect } from 'react'

const ALVOS = 'main > section, main .card, main .mk-card, main details, main .steps li'

export default function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

    const principal = document.querySelector('main')
    if (!principal) return

    const vistos = new WeakSet()
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('scroll-reveal--visible')
        observer.unobserve(entry.target)
      })
    }, { rootMargin: '0px 0px -40px 0px' })

    const observar = elemento => {
      if (vistos.has(elemento)) return
      vistos.add(elemento)
      const irmaos = Array.from(elemento.parentElement?.children || [])
        .filter(item => item.matches('.card, .mk-card, details, li'))
      const indice = irmaos.indexOf(elemento)
      if (indice > 0) elemento.style.setProperty('--scroll-reveal-delay', `${Math.min(indice, 5) * 70}ms`)
      elemento.classList.add('scroll-reveal')
      observer.observe(elemento)
    }

    const procurar = no => {
      if (!(no instanceof Element)) return
      if (no.matches(ALVOS)) observar(no)
      no.querySelectorAll(ALVOS).forEach(observar)
    }

    document.documentElement.classList.add('scroll-reveal-enabled')
    procurar(principal)

    const mutacoes = new MutationObserver(registos => {
      registos.forEach(registo => registo.addedNodes.forEach(procurar))
    })
    mutacoes.observe(principal, { childList: true, subtree: true })

    return () => {
      mutacoes.disconnect()
      observer.disconnect()
      document.documentElement.classList.remove('scroll-reveal-enabled')
    }
  }, [])

  return null
}
