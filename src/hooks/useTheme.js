import { useState, useEffect } from 'react'
export default function useTheme() {
  const [theme, setTheme] = useState(null) // null = seguir o sistema
  const [systemDark] = useState(() => matchMedia('(prefers-color-scheme:dark)').matches)
  useEffect(() => {
    const r = document.documentElement
    theme ? r.setAttribute('data-theme', theme) : r.removeAttribute('data-theme')
  }, [theme])
  const isDark = theme ? theme === 'dark' : systemDark
  const toggle = () => setTheme(isDark ? 'light' : 'dark')
  return { toggle, isDark }
}
