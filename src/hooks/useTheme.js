import { useState, useEffect } from 'react'
export default function useTheme() {
  const [theme, setTheme] = useState(null) // null = seguir o sistema
  useEffect(() => {
    const r = document.documentElement
    theme ? r.setAttribute('data-theme', theme) : r.removeAttribute('data-theme')
  }, [theme])
  const toggle = () => {
    const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches
    setTheme(dark ? 'light' : 'dark')
  }
  return { toggle }
}
