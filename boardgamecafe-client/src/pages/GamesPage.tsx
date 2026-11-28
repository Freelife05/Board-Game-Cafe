import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import type { BoardGame, PagedResult } from '../types';
import { useAuth } from '../contexts/AuthContext';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal, { Field } from '../components/Modal';
import GameCover from '../components/GameCover';
import GameDetail from '../components/GameDetail';
import Icon, { Bars } from '../components/Icon';

export default function GamesPage() {
  const { isAdmin } = useAuth();
  const [data, setData] = useState<PagedResult<BoardGame> | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const [page, setPage] = useState(1);
  const [title, setTitle] = useState(q);
  const [selected, setSelected] = useState<BoardGame | null>(null);
  const [genre, setGenre] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [descending, setDescending] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<BoardGame | null>(null);
  const [form, setForm] = useState(defaultForm());
  const [deleteId, setDeleteId] = useState<number | null>(null);

  function defaultForm() {
    return { title: '', genre: '', minPlayers: 2, maxPlayers: 4, difficultyLevel: 'Medium', playTimeMinutes: 60, condition: 'Good', pricePerHour: 3, isAvailable: true, imageUrl: '', description: '', fullDescription: '' };
  }

  const fetchGames = async (override?: { title: string; page: number }) => {
    try {
      const params = { title: override?.title ?? title, genre, page: override?.page ?? page, pageSize: 8, sortBy, descending };
      const { data: res } = await api.get('/boardgames', { params });
      setData(res);
    } catch { toast.error('Failed to load games'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchGames(); }, [page, sortBy, descending]);

  // Navbar search: /games?q=...
  useEffect(() => {
    if (q === title) return;
    setTitle(q); setPage(1); fetchGames({ title: q, page: 1 });
  }, [q]);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); fetchGames(); };
  const clearFilters = async () => {
    setTitle(''); setGenre(''); setPage(1);
    try {
      const { data: res } = await api.get('/boardgames', { params: { page: 1, pageSize: 8, sortBy, descending } });
      setData(res);
    } catch { toast.error('Failed to load games'); }
  };

  const openCreate = () => { setEditing(null); setForm(defaultForm()); setShowForm(true); };
  const openEdit = (g: BoardGame) => { setEditing(g); setForm({ ...g, imageUrl: g.imageUrl || '', description: g.description || '', fullDescription: g.fullDescription || '' }); setShowForm(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/boardgames/${editing.id}`, form);
        toast.success('Game updated');
      } else {
        await api.post('/boardgames', form);
        toast.success('Game added');
      }
      setShowForm(false);
      fetchGames();
    } catch (err: any) { toast.error(err.response?.data?.detail || 'Failed to save'); }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try { await api.delete(`/boardgames/${deleteId}`); toast.success('Deleted'); fetchGames(); }
    catch (err: any) { toast.error(err.response?.data?.detail || 'Failed to delete'); }
    finally { setDeleteId(null); }
  };

  const hasFilters = title !== '' || genre !== '';

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumbs"><Link to="/">Home</Link> › Games</div>
          <h1 className="page-title">Board Games</h1>
          <p className="page-sub">From quick party games to deep strategy. Find something for every group.</p>
        </div>
        {isAdmin && <button onClick={openCreate} className="btn btn--primary"><Icon name="plus" /> Add game</button>}
      </div>

      <form onSubmit={handleSearch} className="toolbar">
        <div className="toolbar-search">
          <input className="input" placeholder="Search by title…" value={title} onChange={e => setTitle(e.target.value)} maxLength={100} aria-label="Search by title" />
        </div>
        <input className="input" placeholder="Genre" value={genre} onChange={e => setGenre(e.target.value)} maxLength={50} aria-label="Filter by genre" />
        <select className="select" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort by">
          <option value="title">Sort: Title</option>
          <option value="genre">Sort: Genre</option>
          <option value="priceperhour">Sort: Price</option>
          <option value="difficultylevel">Sort: Difficulty</option>
        </select>
        <button type="button" onClick={() => setDescending(d => !d)} className="btn btn--soft" aria-label="Toggle sort direction">
          {descending ? '↓ Desc' : '↑ Asc'}
        </button>
        <button type="submit" className="btn btn--primary">Search</button>
      </form>

      {loading ? (
        <div className="grid grid--games">{Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton" />)}</div>
      ) : data?.items.length === 0 ? (
        <div className="empty">
          <div className="empty-icon"><Icon name="dice" size={22} /></div>
          <h3>No games found</h3>
          <p>Try a different title or genre.</p>
          {hasFilters && <button className="btn btn--ghost" onClick={clearFilters}>Clear filters</button>}
        </div>
      ) : (
        <div className="grid grid--games">
          {data?.items.map(g => (
            <article key={g.id} className="card card--clickable" onClick={() => setSelected(g)}>
              <GameCover game={g} />
              <div className="card-body">
                <h3 className="card-title">{g.title}</h3>
                <span className="card-meta">{g.genre}</span>
                <div className="tags">
                  <span className="tag"><Icon name="user" size={14} /> {g.minPlayers} - {g.maxPlayers}</span>
                  <span className="tag"><Icon name="clock" size={14} /> {g.playTimeMinutes} min</span>
                </div>
                <div className="card-row"><span>Complexity</span><Bars level={g.difficultyLevel} /></div>
                {g.description && <p className="card-desc">{g.description}</p>}
                <div className="card-foot">
                  <span className="price">€{g.pricePerHour}<small>/hr</small></span>
                  {isAdmin && (
                    <div className="admin-actions" onClick={e => e.stopPropagation()}>
                      <button onClick={() => openEdit(g)} className="icon-btn" aria-label={`Edit ${g.title}`} title="Edit"><Icon name="edit" size={14} /></button>
                      <button onClick={() => setDeleteId(g.id)} className="icon-btn icon-btn--danger" aria-label={`Delete ${g.title}`} title="Delete"><Icon name="trash" size={14} /></button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {data && data.totalCount > 0 && (
        <div className="list-foot">
          <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
          <p className="count">{data.totalCount} games in the library</p>
        </div>
      )}

      {selected && <GameDetail game={selected} onClose={() => setSelected(null)} />}

      {deleteId !== null && (
        <ConfirmDialog
          title="Delete game?"
          message="This game will be removed from the library. This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}

      {showForm && (
        <Modal
          title={editing ? 'Edit game' : 'Add a game'}
          subtitle={editing ? editing.title : 'Add a new title to the library.'}
          onClose={() => setShowForm(false)}
          onSubmit={handleSubmit}
          submitLabel={editing ? 'Save changes' : 'Add game'}
        >
          <Field label="Title">
            <input className="input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required maxLength={100} />
          </Field>
          <Field label="Genre">
            <input className="input" value={form.genre} onChange={e => setForm(f => ({ ...f, genre: e.target.value }))} required maxLength={50} />
          </Field>
          <div className="field-row">
            <Field label="Min players">
              <input className="input" type="number" value={form.minPlayers} onChange={e => setForm(f => ({ ...f, minPlayers: +e.target.value }))} required min={1} max={20} />
            </Field>
            <Field label="Max players">
              <input className="input" type="number" value={form.maxPlayers} onChange={e => setForm(f => ({ ...f, maxPlayers: +e.target.value }))} required min={1} max={20} />
            </Field>
          </div>
          <div className="field-row">
            <Field label="Difficulty">
              <select className="select" value={form.difficultyLevel} onChange={e => setForm(f => ({ ...f, difficultyLevel: e.target.value }))}>
                <option>Easy</option><option>Medium</option><option>Hard</option><option>Expert</option>
              </select>
            </Field>
            <Field label="Condition">
              <select className="select" value={form.condition} onChange={e => setForm(f => ({ ...f, condition: e.target.value }))}>
                <option>Excellent</option><option>Good</option><option>Fair</option><option>Poor</option>
              </select>
            </Field>
          </div>
          <div className="field-row">
            <Field label="Play time" hint="minutes">
              <input className="input" type="number" value={form.playTimeMinutes} onChange={e => setForm(f => ({ ...f, playTimeMinutes: +e.target.value }))} min={1} max={600} />
            </Field>
            <Field label="Price per hour" hint="€">
              <input className="input" type="number" step="0.5" value={form.pricePerHour} onChange={e => setForm(f => ({ ...f, pricePerHour: +e.target.value }))} min={0} />
            </Field>
          </div>
          <Field label="Image URL" hint="optional">
            <input className="input" value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} maxLength={255} placeholder="https://…" />
          </Field>
          <Field label="Short description" hint="optional, shown on the card">
            <textarea className="textarea" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} maxLength={500} />
          </Field>
          <Field label="Full description" hint="10–1000 characters, shown in the game details">
            <textarea className="textarea" style={{ minHeight: 130 }} value={form.fullDescription} onChange={e => setForm(f => ({ ...f, fullDescription: e.target.value }))} required minLength={10} maxLength={1000} />
          </Field>
          <label className="check">
            <input type="checkbox" checked={form.isAvailable} onChange={e => setForm(f => ({ ...f, isAvailable: e.target.checked }))} />
            Available to play
          </label>
        </Modal>
      )}
    </div>
  );
}
