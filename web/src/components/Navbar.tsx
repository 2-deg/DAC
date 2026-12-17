import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Search, SunMoon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { CommandSearch } from './CommandSearch'
import './field-shell.css'

const destinations = [['/curriculum','Knowledge atlas'],['/studios','Studios'],['/workplace','Workplace'],['/assessments','Practice'],['/dashboard','Progress'],['/stories','Stories'],['/portfolio','Portfolio'],['/reference','Reference']]

export function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const [searchOpen,setSearchOpen] = useState(false)
  const menu = useRef<HTMLDetailsElement>(null)
  const summary = useRef<HTMLElement>(null)
  const {pathname} = useLocation()
  useEffect(() => { if (menu.current) menu.current.open = false }, [pathname])
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(open=>!open)
      }
    }
    window.addEventListener('keydown',key)
    return () => window.removeEventListener('keydown',key)
  },[])
  return <header className="field-nav">
    <Link to="/" className="field-brand" aria-label="DAU / Data Analytics Universe home"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11" fill="none" stroke="currentColor"/><path d="M4 17 13 7l10 12" fill="none" stroke="currentColor"/><circle cx="13" cy="7" r="2" fill="currentColor"/></svg><strong>DAU</strong><span> / Data Analytics Universe</span></Link>
    <nav className="field-primary" aria-label="Primary">{destinations.slice(0,2).map(([to,label])=><NavLink key={to} to={to}>{label}</NavLink>)}</nav>
    <div className="field-tools"><button type="button" aria-label="Open global search" onClick={()=>setSearchOpen(true)}><Search size={17}/></button><button type="button" aria-label={`Cycle theme, current theme ${theme}`} onClick={toggleTheme}><SunMoon size={17}/></button>
      <details ref={menu} onKeyDown={e=>{if(e.key==='Escape' && menu.current?.open){menu.current.open=false;summary.current?.focus()}}}><summary ref={el=>{summary.current=el}}>Explore</summary><nav aria-label="All destinations">{destinations.map(([to,label])=><NavLink key={to} to={to} onClick={()=>{if(menu.current)menu.current.open=false}}>{label}<span aria-hidden="true">↗</span></NavLink>)}</nav></details>
    </div><CommandSearch open={searchOpen} onClose={()=>setSearchOpen(false)}/>
  </header>
}
