import { Link } from 'react-router-dom';
import { Brand } from './Navbar';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <Brand />
        <nav className="footer-links" aria-label="Footer">
          <Link to="/games">Games</Link>
          <Link to="/tables">Tables</Link>
          <Link to="/reservations">Reservations</Link>
          <Link to="/register">Sign up</Link>
        </nav>
        <small>© {new Date().getFullYear()} BoardGame Café</small>
      </div>
    </footer>
  );
}
