import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import Icon from './Icon'
import logo from '../assets/logo-header.png'

// Sidebar items for each role. Every item is a real page.
const NAV = {
  farmer: [
    { to: '/farmer', label: 'Dashboard', icon: 'home', end: true },
    { to: '/farmer/produce', label: 'My Produce', icon: 'package' },
    { to: '/farmer/new', label: 'Post Produce', icon: 'plusCircle' },
    { to: '/farmer/requests', label: 'Transport Requests', icon: 'list' },
    { to: '/farmer/offers', label: 'Driver Offers', icon: 'users' },
    { to: '/farmer/deliveries', label: 'My Deliveries', icon: 'truck' },
    { to: '/profile', label: 'Profile', icon: 'user' },
    { to: '/settings', label: 'Settings', icon: 'settings' },
  ],
  transporter: [
    { to: '/transporter', label: 'Dashboard', icon: 'home', end: true },
    { to: '/transporter/loads', label: 'Available Jobs', icon: 'briefcase' },
    { to: '/transporter/jobs', label: 'My Deliveries', icon: 'truck' },
    { to: '/transporter/earnings', label: 'Earnings', icon: 'wallet' },
    { to: '/transporter/vehicles', label: 'My Vehicles', icon: 'package' },
    { to: '/profile', label: 'Profile', icon: 'user' },
    { to: '/settings', label: 'Settings', icon: 'settings' },
  ],
}

const FOOTER = {
  farmer: 'Supporting Ghanaian Farmers',
  transporter: 'Driving Ghana Forward',
}

// eslint-disable-next-line react-refresh/only-export-components
export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')
}

export function GhanaFlag() {
  return (
    <span className="gh-flag" role="img" aria-label="Flag of Ghana">
      <span /><span><Icon name="star" size={9} /></span><span />
    </span>
  )
}

export function BrandMark({ light = false }) {
  return (
    <span className={`brandmark ${light ? 'brandmark-light' : ''}`}>
      <img src={logo} alt="FarmHaul" className="brandmark-logo" />
    </span>
  )
}

export default function Layout() {
  const { user, profile, loading } = useAuth()
  const { pathname } = useLocation()

  if (profile) return <AppShell profile={profile} />

  // The front page runs edge to edge and has its own header and footer.
  if (pathname === '/' && !loading && !user) return <Outlet />

  // Visitors: front page, sign in and sign up keep the simple top bar.
  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <img src={logo} alt="FarmHaul" className="brand-logo" />
          </Link>
          {!loading && !user && (
            <div className="topbar-actions">
              <Link className="btn btn-ghost btn-small" to="/signin">Sign in</Link>
              <Link className="btn btn-primary btn-small" to="/signup">Create account</Link>
            </div>
          )}
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  )
}

function AppShell({ profile }) {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const links = NAV[profile.role] ?? []

  // Leave the current page first, so the next person who signs in
  // isn't sent back to a page meant for this account.
  function handleSignOut() {
    setMenuOpen(false)
    setDrawerOpen(false)
    navigate('/', { replace: true })
    signOut()
  }

  // Escape closes the drawer and the account menu; a click outside closes the menu.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false)
        setMenuOpen(false)
      }
    }
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [])

  const roleName = profile.role === 'farmer' ? 'Farmer' : 'Driver'

  return (
    <div className={`shell ${drawerOpen ? 'drawer-open' : ''}`}>
      <aside className="sidebar" aria-label="Main navigation">
        <div className="sidebar-head">
          <Link to="/" className="sidebar-brand" onClick={() => setDrawerOpen(false)}>
            <BrandMark light />
          </Link>
          <button className="sidebar-close" onClick={() => setDrawerOpen(false)} aria-label="Close menu">
            <Icon name="close" size={22} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setDrawerOpen(false)}>
              <Icon name={l.icon} size={20} />
              {l.label}
            </NavLink>
          ))}
        </nav>

        <button className="sidebar-logout" onClick={handleSignOut}>
          <Icon name="logout" size={20} />
          Logout
        </button>

        <div className="sidebar-foot">
          <p>{FOOTER[profile.role]}</p>
          <GhanaFlag />
        </div>
      </aside>

      <button
        className="scrim"
        aria-label="Close menu"
        tabIndex={drawerOpen ? 0 : -1}
        onClick={() => setDrawerOpen(false)}
      />

      <div className="shell-main">
        <header className="appbar">
          <button className="appbar-menu" onClick={() => setDrawerOpen(true)} aria-label="Open menu" aria-expanded={drawerOpen}>
            <Icon name="menu" size={22} />
          </button>
          <Link to="/" className="appbar-brand"><BrandMark /></Link>

          <div className="account" ref={menuRef}>
            <button
              className="account-btn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <span className="avatar" aria-hidden="true">{initials(profile.full_name)}</span>
              <span className="user-meta">
                <span className="user-name">{profile.full_name}</span>
                <span className="user-role">{roleName} · {profile.area}</span>
              </span>
              <Icon name="down" size={18} className="account-caret" />
            </button>
            {menuOpen && (
              <div className="account-menu" role="menu">
                <Link role="menuitem" to="/profile" onClick={() => setMenuOpen(false)}><Icon name="user" size={18} /> Profile</Link>
                <Link role="menuitem" to="/settings" onClick={() => setMenuOpen(false)}><Icon name="settings" size={18} /> Settings</Link>
                <button role="menuitem" onClick={handleSignOut}><Icon name="logout" size={18} /> Sign out</button>
              </div>
            )}
          </div>
        </header>

        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
