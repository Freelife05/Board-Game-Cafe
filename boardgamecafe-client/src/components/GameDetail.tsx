import { useNavigate } from 'react-router-dom';
import type { BoardGame } from '../types';
import { useAuth } from '../contexts/AuthContext';
import GameCover, { coverColor } from './GameCover';
import Icon, { Bars } from './Icon';
import { usePhotoCredit } from './photoCredits';

/** Full game panel shown when a game card is opened. */
export default function GameDetail({ game, onClose }: { game: BoardGame; onClose: () => void }) {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const credit = usePhotoCredit(game.imageUrl);
  const book = () => navigate(user ? `/reservations/new?gameId=${game.id}` : '/login');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--lg" role="dialog" aria-labelledby="gp-title" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close"><Icon name="close" /></button>

        <div className="gp-banner" style={{ '--tint': coverColor(game.genre || game.title) } as React.CSSProperties}>
          {game.imageUrl && <div className="photo-bg" style={{ backgroundImage: `url("${game.imageUrl}")` }} />}
          <div className="gp-box"><GameCover game={game} showStatus={false} hideTitle={!!game.imageUrl} /></div>
          <div>
            <div className="chips">
              <span className="chip">{game.genre}</span>
              <span className="chip">{game.difficultyLevel}</span>
              {!game.isAvailable && <span className="chip" style={{ background: 'var(--bad)' }}>Unavailable</span>}
            </div>
            <h2 id="gp-title" className="gp-title">{game.title}</h2>
            <div className="gp-meta">
              <span><Icon name="user" /> {game.minPlayers} - {game.maxPlayers}</span>
              <span><Icon name="clock" /> {game.playTimeMinutes} min</span>
            </div>
          </div>
        </div>

        <div className="gp-body">
          <div>
            <h4>About</h4>
            {game.description && <p className="gp-lead">{game.description}</p>}
            <p>{game.fullDescription || (game.description ? '' : 'No description yet.')}</p>
            {!isAdmin && (
              <button className="btn btn--primary btn--lg" style={{ marginTop: '1.25rem' }} onClick={book} disabled={!game.isAvailable}>
                {game.isAvailable ? 'Book a table with this game' : 'Currently unavailable'}
              </button>
            )}
          </div>
          <div>
            <h4>Game information</h4>
            <div className="panel">
              <table className="info-table">
                <tbody>
                  <tr><th>Genre</th><td>{game.genre}</td></tr>
                  <tr><th>Number of players</th><td><span className="tag"><Icon name="user" size={14} /> {game.minPlayers} - {game.maxPlayers}</span></td></tr>
                  <tr><th>Game duration</th><td><span className="tag"><Icon name="clock" size={14} /> {game.playTimeMinutes} mins</span></td></tr>
                  <tr><th>Complexity</th><td><Bars level={game.difficultyLevel} /> <span style={{ marginLeft: 6 }}>{game.difficultyLevel}</span></td></tr>
                  <tr><th>Condition</th><td>{game.condition}</td></tr>
                  <tr><th>Price</th><td>€{game.pricePerHour} / hour</td></tr>
                  <tr><th>In the library since</th><td>{new Date(game.addedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</td></tr>
                </tbody>
              </table>
            </div>
            {credit && (
              <p className="photo-credit">
                Photo: <a href={credit.source} target="_blank" rel="noreferrer">{credit.author}</a>,{' '}
                {credit.licenseUrl
                  ? <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a>
                  : credit.license}{' '}
                via Wikimedia Commons
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
