import { useState } from 'react';
import type { BoardGame } from '../types';

const COVER_COLORS = ['#2f5d4a', '#3b2f6b', '#b4532a', '#1f4e6b', '#8a3b52', '#9a7420', '#4a5a2a', '#5b3a29'];

export function coverColor(key: string) {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COVER_COLORS[h % COVER_COLORS.length];
}

interface Props {
  game: BoardGame;
  /** Compact thumbnail: initial only (and no title at all over a photo). */
  short?: boolean;
  showStatus?: boolean;
  /** Hide the title text (e.g. when it's printed right next to the cover). */
  hideTitle?: boolean;
}

/** Game cover: the game's photo as background with its title over it, or a generated cover. */
export default function GameCover({ game, short = false, showStatus = true, hideTitle = false }: Props) {
  const [broken, setBroken] = useState(false);
  const hasPhoto = !!game.imageUrl && !broken;
  const showTitle = !hideTitle && !(short && hasPhoto);

  return (
    <div className={`cover${hasPhoto ? ' cover--photo' : ''}`} style={{ '--tint': coverColor(game.genre || game.title) } as React.CSSProperties}>
      {hasPhoto && (
        <>
          <img src={game.imageUrl} alt="" loading="lazy" onError={() => setBroken(true)} />
          <div className="cover-shade" />
        </>
      )}
      {showTitle && <span className="cover-art">{short ? game.title.charAt(0) : game.title}</span>}
      {showStatus && (
        <span className={`badge ${game.isAvailable ? 'badge--ok' : 'badge--bad'}`}>
          {game.isAvailable ? 'Available' : 'Unavailable'}
        </span>
      )}
    </div>
  );
}
