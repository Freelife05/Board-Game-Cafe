import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import type { BoardGame, CafeTable } from '../types';
import { useAuth } from '../contexts/AuthContext';
import GameCover, { coverColor } from '../components/GameCover';
import GameDetail from '../components/GameDetail';
import Icon, { Bars } from '../components/Icon';

export default function HomePage() {
  const { user, isAdmin } = useAuth();
  const [games, setGames] = useState<BoardGame[]>([]);
  const [gameCount, setGameCount] = useState<number | null>(null);
  const [tables, setTables] = useState<CafeTable[]>([]);
  const [selected, setSelected] = useState<BoardGame | null>(null);
  const [spot, setSpot] = useState(0);
  const [paused, setPaused] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/boardgames', { params: { pageSize: 5, sortBy: 'title' } })
      .then(r => { setGames(r.data.items); setGameCount(r.data.totalCount); })
      .catch(() => {});
    api.get('/tables', { params: { pageSize: 100 } })
      .then(r => setTables(r.data.items))
      .catch(() => {});
  }, []);

  // Auto-advance the spotlight every 6s unless hovered / reduced motion.
  useEffect(() => {
    if (paused || games.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setSpot(i => (i + 1) % games.length), 6000);
    return () => window.clearInterval(id);
  }, [paused, games.length]);

  const current = games[spot];
  const go = (d: number) => setSpot(i => (i + d + games.length) % games.length);
  const bookWith = (g: BoardGame) => navigate(user ? `/reservations/new?gameId=${g.id}` : '/login');

  const rates = tables.map(t => t.hourlyRate);
  const maxSeats = tables.length ? Math.max(...tables.map(t => t.capacity)) : null;
  const minRate = rates.length ? Math.min(...rates) : null;
  const maxRate = rates.length ? Math.max(...rates) : null;
  const vipCount = tables.filter(t => t.isVIP).length;
  const zones = [...new Set(tables.map(t => t.locationZone))];
  const dash = (v: number | null, f: (n: number) => string = String) => (v === null ? '—' : f(v));

  const bookTarget = isAdmin ? '/reservations' : user ? '/reservations/new' : '/login';

  return (
    <>
      <section
        className="banner spot"
        style={current ? ({ '--spot': coverColor(current.genre || current.title) } as React.CSSProperties) : undefined}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-roledescription="carousel"
        aria-label="Featured games"
      >
        {games.map((g, i) => g.imageUrl && (
          <div key={g.id} className={`photo-bg${i === spot ? ' is-on' : ''}`} style={{ backgroundImage: `url("${g.imageUrl}")` }} aria-hidden="true" />
        ))}
        <div className="container spot-inner">
          {current ? (
            <div className="spot-slide" key={current.id} aria-live="polite">
              <button type="button" className="spot-box" onClick={() => setSelected(current)} aria-label={`Open ${current.title}`}>
                <GameCover game={current} showStatus={false} />
              </button>
              <div className="spot-info">
                <span className="spot-kicker">Featured from our library · {spot + 1} / {games.length}</span>
                <div className="chips">
                  <span className="chip chip--gold">{current.genre}</span>
                  <span className="chip">{current.difficultyLevel}</span>
                  <span className={`chip ${current.isAvailable ? 'chip--ok' : 'chip--bad'}`}>{current.isAvailable ? 'Available' : 'Unavailable'}</span>
                </div>
                <h1 className="spot-title">{current.title}</h1>
                <div className="gp-meta">
                  <span><Icon name="user" /> {current.minPlayers} - {current.maxPlayers}</span>
                  <span><Icon name="clock" /> {current.playTimeMinutes} min</span>
                  <span><Bars level={current.difficultyLevel} /></span>
                  <span><Icon name="euro" /> {current.pricePerHour}/hr</span>
                </div>
                {current.description && <p className="spot-desc">{current.description}</p>}
                <div className="spot-actions">
                  {!isAdmin && current.isAvailable && (
                    <button type="button" className="btn btn--primary btn--lg" onClick={() => bookWith(current)}>Book with this game</button>
                  )}
                  <button type="button" className="btn btn--glass btn--lg" onClick={() => setSelected(current)}>Game details</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="spot-slide spot-slide--empty">
              <h1 className="spot-title">Board Game Café</h1>
              <p className="spot-desc">Loading our game library…</p>
            </div>
          )}

          {games.length > 1 && (
            <>
              <button type="button" className="spot-arrow spot-arrow--prev" onClick={() => go(-1)} aria-label="Previous game"><Icon name="arrow" size={20} /></button>
              <button type="button" className="spot-arrow spot-arrow--next" onClick={() => go(1)} aria-label="Next game"><Icon name="arrow" size={20} /></button>
              <div className="spot-dots">
                {games.map((g, i) => (
                  <button key={g.id} type="button" aria-label={`Show ${g.title}`} aria-current={i === spot}
                    className={i === spot ? 'on' : ''} onClick={() => setSpot(i)} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <div className="cta-split">
        <Link to="/games" className="cta-big">Browse</Link>
        <span className="cta-or">or</span>
        <Link to={bookTarget} className="cta-big">{isAdmin ? 'Manage' : 'Book'}</Link>
      </div>

      <div className="container">
        <div className="promo">
          <div>
            <h2>Play <b>{dash(gameCount)} games</b> at <b>{tables.length || '—'} tables</b>.</h2>
            <p>
              Reserve online in under a minute.<br />
              Choose your game in advance, or decide when you arrive.<br />
              See the price before you confirm.
            </p>
          </div>
          {user
            ? <Link to={isAdmin ? '/reservations' : '/reservations/new'} className="btn btn--primary btn--lg">{isAdmin ? 'View all reservations' : 'Make a reservation'}</Link>
            : <Link to="/register" className="btn btn--primary btn--lg">Create a free account</Link>}
        </div>

        <div className="home-cols">
          <div>
            <section>
              <h2 className="panel-title">Game library</h2>
              <div className="panel">
                <div className="panel-head"><span>Game</span><span>Price</span></div>
                {games.length === 0 && <p className="count" style={{ padding: '1rem' }}>No games yet.</p>}
                {games.map(g => (
                  <a key={g.id} href="/games" className="list-row" onClick={e => { e.preventDefault(); setSelected(g); }}>
                    <div className="list-thumb"><GameCover game={g} short showStatus={false} /></div>
                    <div className="list-main">
                      <strong>{g.title}</strong>
                      <span>{g.genre} · {g.minPlayers}-{g.maxPlayers} players · {g.playTimeMinutes} min</span>
                    </div>
                    <div className="list-end">€{g.pricePerHour}/hr</div>
                  </a>
                ))}
                <Link to="/games" className="panel-link">See all games →</Link>
              </div>
            </section>

            <section>
              <h2 className="panel-title">Tables</h2>
              <div className="panel">
                <div className="panel-head"><span>Table</span><span>Rate</span></div>
                {tables.slice(0, 5).map(t => (
                  <Link key={t.id} to="/tables" className="list-row">
                    <div className="list-thumb" style={{ background: t.isVIP ? 'var(--gold-bg)' : 'var(--banner)', color: t.isVIP ? '#3a2c00' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                      {t.tableNumber}
                    </div>
                    <div className="list-main">
                      <strong>Table #{t.tableNumber}{t.isVIP && ' · VIP'}</strong>
                      <span>{t.locationZone} · {t.capacity} seats · {t.status}</span>
                    </div>
                    <div className="list-end">€{t.hourlyRate}/hr</div>
                  </Link>
                ))}
                <Link to="/tables" className="panel-link">See all tables →</Link>
              </div>
            </section>
          </div>

          <div>
            <section>
              <h2 className="panel-title">Café information</h2>
              <div className="panel">
                <table className="info-table">
                  <tbody>
                    <tr><th>Games in the library</th><td>{dash(gameCount)}</td></tr>
                    <tr><th>Tables</th><td>{tables.length || '—'}</td></tr>
                    <tr><th>VIP tables</th><td>{tables.length ? vipCount : '—'}</td></tr>
                    <tr><th>Biggest table</th><td><span className="tag"><Icon name="user" size={14} /> {dash(maxSeats)} seats</span></td></tr>
                    <tr><th>Table rates</th><td>{minRate === null ? '—' : `€${minRate} – €${maxRate} / hour`}</td></tr>
                    <tr><th>Zones</th><td>{zones.length ? zones.join(', ') : '—'}</td></tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="panel-title">Complexity guide</h2>
              <div className="panel">
                <table className="info-table">
                  <tbody>
                    <tr><th>Easy</th><td><Bars level="Easy" /> <span className="count" style={{ marginLeft: 6 }}>Learn in 5 minutes</span></td></tr>
                    <tr><th>Medium</th><td><Bars level="Medium" /> <span className="count" style={{ marginLeft: 6 }}>Some strategy</span></td></tr>
                    <tr><th>Hard</th><td><Bars level="Hard" /> <span className="count" style={{ marginLeft: 6 }}>Plan ahead</span></td></tr>
                    <tr><th>Expert</th><td><Bars level="Expert" /> <span className="count" style={{ marginLeft: 6 }}>For seasoned players</span></td></tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="panel-title">How booking works</h2>
              <div className="panel">
                <table className="info-table">
                  <tbody>
                    <tr><th>1. Pick a table</th><td style={{ fontWeight: 400 }}>Filter by zone, size and status</td></tr>
                    <tr><th>2. Choose a game</th><td style={{ fontWeight: 400 }}>Optional, it will be waiting for you</td></tr>
                    <tr><th>3. Confirm</th><td style={{ fontWeight: 400 }}>Hours × table rate, shown up front</td></tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </div>

      {selected && <GameDetail game={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
