import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, LogOut, Search, ShieldCheck, SunMoon, User } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { SHOW_AUTH_NAV } from '../config/auth'
import { CommandSearch } from './CommandSearch'
import './field-shell.css'

const destinations = [['/curriculum','Knowledge atlas'],['/studios','Studios'],['/workplace','Workplace'],['/assessments','Practice'],['/dashboard','Progress'],['/stories','Stories'],['/portfolio','Portfolio'],['/reference','Reference']]

const MENU_ARROW = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11"/></svg>

/** Accessible <details> dropdown: aria-expanded + aria-controls, Escape returns
 *  focus to the trigger, outside click and route changes close it. */
function useMenuDismiss(ref: React.RefObject<HTMLDetailsElement | null>) {
  const [isOpen, setOpen] = useState(false)
  const summary = useRef<HTMLElement>(null)

  useEffect(() => {
    const onPointerDown = (e: MouseEvent | PointerEvent) => {
      if (ref.current?.open && !ref.current.contains(e.target as Node)) {
        ref.current.open = false
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && ref.current?.open) {
        ref.current.open = false
        setOpen(false)
        summary.current?.focus()
      }
    }
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [ref])

  const close = () => {
    if (ref.current) ref.current.open = false
    setOpen(false)
  }
  return { isOpen, setOpen, close, summary }
}

export function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const { session, user, isAdmin, loading: authLoading, signOut } = useAuth()
  const navigate = useNavigate()
  const [searchOpen,setSearchOpen] = useState(false)
  const menu = useRef<HTMLDetailsElement>(null)
  const account = useRef<HTMLDetailsElement>(null)
  const explore = useMenuDismiss(menu)
  const acct = useMenuDismiss(account)
  const {pathname} = useLocation()
  useEffect(() => { explore.close(); acct.close() /* eslint-disable-line react-hooks/exhaustive-deps */ }, [pathname])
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

  const handleSignOut = () => {
    explore.close()
    acct.close()
    void signOut().then(() => navigate('/', { replace: true }))
  }

  // Auth links wait for the initial session check (authLoading) so a signed-in
  // user never sees a "Sign in" link flash before their account control appears.
  const authUi = !authLoading && (session
    ? (
      <details className="field-account" ref={account}
        onToggle={e => acct.setOpen((e.target as HTMLDetailsElement).open)}>
        <summary ref={el=>{acct.summary.current=el}} aria-expanded={acct.isOpen} aria-haspopup="menu"
          aria-controls="field-account-menu"
          aria-label={user?.email ? `Account menu for ${user.email}` : 'Account menu'}>
          <User size={15} aria-hidden="true"/>
          <span className="acct-email">{user?.email ?? 'Account'}</span>
        </summary>
        <nav id="field-account-menu" role="menu" aria-label="Account">
          {user?.email && <span className="field-account-email">{user.email}</span>}
          <NavLink to="/dashboard" role="menuitem" onClick={()=>acct.close()}><LayoutDashboard size={15} aria-hidden="true"/> Dashboard · Progress{MENU_ARROW}</NavLink>
          {isAdmin && <NavLink to="/admin" role="menuitem" onClick={()=>acct.close()}><ShieldCheck size={15} aria-hidden="true"/> Admin dashboard{MENU_ARROW}</NavLink>}
          <button type="button" role="menuitem" onClick={handleSignOut}><LogOut size={15} aria-hidden="true"/> Sign out{MENU_ARROW}</button>
        </nav>
      </details>
    )
    : <Link to="/login" className="field-auth-pill">Sign in</Link>)

  return <header className="field-nav">
    <Link to="/" className="field-brand" aria-label="DAU / Data Analytics Universe home"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 2v24M2 14h24M5.5 5.5l17 17m0-17-17 17" fill="none" stroke="currentColor" strokeWidth="1.4"/><circle cx="14" cy="14" r="7" fill="none" stroke="currentColor" strokeWidth="1.4"/></svg><strong>DAU<span>. </span></strong><span>DATA ANALYTICS<br/>UNIVERSE</span></Link>
    <nav className="field-primary" aria-label="Primary">{destinations.slice(0,2).map(([to,label])=><NavLink key={to} to={to}>{label}</NavLink>)}</nav>
    <div className="field-tools"><button type="button" aria-label="Open global search" onClick={()=>setSearchOpen(true)}><Search size={17}/></button><button type="button" aria-label={`Cycle color theme — page content is currently ${theme} (header and footer are always dark)`} title={`Cycle color theme — currently ${theme}`} onClick={toggleTheme}><SunMoon size={17}/></button>
      {SHOW_AUTH_NAV && authUi}
      <details ref={menu} onToggle={e => explore.setOpen((e.target as HTMLDetailsElement).open)}>
        <summary ref={el=>{explore.summary.current=el}} aria-expanded={explore.isOpen} aria-haspopup="menu" aria-controls="field-explore-menu">Explore</summary>
        <nav id="field-explore-menu" role="menu" aria-label="All destinations">{destinations.map(([to,label])=><NavLink key={to} to={to} role="menuitem" onClick={()=>{explore.close()}}>{label}{MENU_ARROW}</NavLink>)}
          {SHOW_AUTH_NAV && !authLoading && (session
            ? <>
                {isAdmin && <NavLink to="/admin" role="menuitem" onClick={()=>{explore.close()}}><ShieldCheck size={15} aria-hidden="true"/> Admin dashboard{MENU_ARROW}</NavLink>}
                <NavLink to="/dashboard" role="menuitem" onClick={()=>{explore.close()}}><LayoutDashboard size={15} aria-hidden="true"/> Dashboard · Progress{MENU_ARROW}</NavLink>
                <button type="button" role="menuitem" onClick={handleSignOut}><LogOut size={15} aria-hidden="true"/> Sign out{MENU_ARROW}</button>
              </>
            : <NavLink to="/login" role="menuitem"><User size={15} aria-hidden="true"/> Sign in{MENU_ARROW}</NavLink>)}
        </nav></details>
    </div><CommandSearch open={searchOpen} onClose={()=>setSearchOpen(false)}/>
  </header>
}
