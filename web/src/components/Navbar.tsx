import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Search, SunMoon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { SHOW_AUTH_NAV } from '../config/auth'
import { CommandSearch } from './CommandSearch'
import './field-shell.css'

const destinations = [['/curriculum','Knowledge atlas'],['/studios','Studios'],['/workplace','Workplace'],['/assessments','Practice'],['/dashboard','Progress'],['/stories','Stories'],['/portfolio','Portfolio'],['/reference','Reference']]

export function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const { session, isAdmin, authAvailable, loading: authLoading, signOut } = useAuth()
  const navigate = useNavigate()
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
    <Link to="/" className="field-brand" aria-label="DAU / Data Analytics Universe home"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 2v24M2 14h24M5.5 5.5l17 17m0-17-17 17" fill="none" stroke="currentColor" strokeWidth="1.4"/><circle cx="14" cy="14" r="7" fill="none" stroke="currentColor" strokeWidth="1.4"/></svg><strong>DAU<span>. </span></strong><span>DATA ANALYTICS<br/>UNIVERSE</span></Link>
    <nav className="field-primary" aria-label="Primary">{destinations.slice(0,2).map(([to,label])=><NavLink key={to} to={to}>{label}</NavLink>)}</nav>
    <div className="field-tools"><button type="button" aria-label="Open global search" onClick={()=>setSearchOpen(true)}><Search size={17}/></button><button type="button" aria-label={`Cycle theme, current theme ${theme}`} onClick={toggleTheme}><SunMoon size={17}/></button>
      {SHOW_AUTH_NAV && authAvailable && !authLoading && (session
        ? <>
            {isAdmin && <Link to="/admin" className="field-auth-pill">Admin</Link>}
            <button type="button" className="field-auth-pill" aria-label="Sign out of Data Analytics Universe" onClick={()=>{void signOut().then(()=>navigate('/',{replace:true}))}}>Sign Out</button>
          </>
        : <Link to="/login" className="field-auth-pill">Sign In</Link>)}
      <details ref={menu} onKeyDown={e=>{if(e.key==='Escape' && menu.current?.open){menu.current.open=false;summary.current?.focus()}}}><summary ref={el=>{summary.current=el}}>Explore</summary><nav aria-label="All destinations">{destinations.map(([to,label])=><NavLink key={to} to={to} onClick={()=>{if(menu.current)menu.current.open=false}}>{label}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11"/></svg></NavLink>)}</nav></details>
    </div><CommandSearch open={searchOpen} onClose={()=>setSearchOpen(false)}/>
  </header>
}
