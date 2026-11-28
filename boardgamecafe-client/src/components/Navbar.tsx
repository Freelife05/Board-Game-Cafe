import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Icon from './Icon';

export function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>;
}

export function Brand() {
  return (
    <Link to="/" className="brand">
      <BrandMark />
      <span className="brand-name">BoardGame<em>Café</em></span>
    </Link>
  );
}

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  useEffect(() => { setOpen(false); }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/games?q=${encodeURIComponent(q.trim())}`);
    setQ('');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? ' active' : ''}`;
  const bookTarget = user ? '/reservations/new' : '/login';

  const links = (
    <>
      <NavLink to="/games" className={linkClass}>Games</NavLink>
      <NavLink to="/tables" className={linkClass}>Tables</NavLink>
      {user && (
        <NavLink to="/reservations" end className={linkClass}>
          {isAdmin ? 'All reservations' : 'My reservations'}
        </NavLink>
      )}
    </>
  );

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Brand />

        <form className="nav-search" onSubmit={handleSearch} role="search">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search games…" aria-label="Search games" maxLength={100} />
          <button type="submit" aria-label="Search"><Icon name="search" size={15} /></button>
        </form>

        <nav className="nav-links" aria-label="Main">{links}</nav>

        <div className="nav-right">
          {user ? (
            <>
              <span className="nav-user">
                <span className="avatar">{user.username.charAt(0)}</span>
                <span>
                  {user.username}
                  {isAdmin && <><br /><span className="role-pill">Admin</span></>}
                </span>
              </span>
              <button onClick={handleLogout} className="nav-text-btn">Log out</button>
            </>
          ) : (
            <>
              <Link to="/register" className="nav-text-btn">Sign up</Link>
              <Link to="/login" className="nav-text-btn">Log in</Link>
            </>
          )}
          {!isAdmin && <Link to={bookTarget} className="btn btn--primary btn--sm">Book a table</Link>}
        </div>

        <button className="nav-toggle" onClick={() => setOpen(o => !o)} aria-label="Toggle menu" aria-expanded={open}>
          <Icon name={open ? 'close' : 'menu'} size={18} />
        </button>
      </div>

      <div className={`nav-mobile${open ? ' open' : ''}`}>
        {links}
        {user ? (
          <button onClick={handleLogout} className="nav-link">Log out ({user.username})</button>
        ) : (
          <>
            <NavLink to="/login" className={linkClass}>Log in</NavLink>
            <NavLink to="/register" className={linkClass}>Sign up</NavLink>
          </>
        )}
        {!isAdmin && <Link to={bookTarget} className="btn btn--primary">Book a table</Link>}
      </div>
    </header>
  );
}
