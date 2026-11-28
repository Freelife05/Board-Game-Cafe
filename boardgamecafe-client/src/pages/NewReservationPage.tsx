import { useState, useEffect, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import type { CafeTable, BoardGame } from '../types';
import { Field } from '../components/Modal';

export default function NewReservationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tables, setTables] = useState<CafeTable[]>([]);
  const [games, setGames] = useState<BoardGame[]>([]);
  const [form, setForm] = useState({
    tableId: searchParams.get('tableId') || '',
    boardGameId: searchParams.get('gameId') || '',
    reservationDate: new Date().toISOString().split('T')[0],
    startTime: '14:00',
    endTime: '16:00',
    partySize: 2,
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [estimatedCost, setEstimatedCost] = useState<number | null>(null);
  const [hours, setHours] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      api.get('/tables', { params: { status: 'Available', pageSize: 100 } }),
      api.get('/boardgames', { params: { pageSize: 100 } }),
    ]).then(([tr, gr]) => {
      setTables(tr.data.items);
      setGames(gr.data.items.filter((g: BoardGame) => g.isAvailable));
    }).catch(() => toast.error('Failed to load tables and games'));
  }, []);

  useEffect(() => {
    if (form.tableId && form.startTime && form.endTime) {
      const table = tables.find(t => t.id === +form.tableId);
      if (table) {
        const [sh, sm] = form.startTime.split(':').map(Number);
        const [eh, em] = form.endTime.split(':').map(Number);
        const h = (eh * 60 + em - sh * 60 - sm) / 60;
        setHours(h > 0 ? h : null);
        setEstimatedCost(h > 0 ? h * table.hourlyRate : null);
      }
    }
  }, [form.tableId, form.startTime, form.endTime, tables]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        tableId: +form.tableId,
        boardGameId: form.boardGameId ? +form.boardGameId : null,
        reservationDate: form.reservationDate + 'T00:00:00.000Z',
        startTime: form.startTime,
        endTime: form.endTime,
        partySize: form.partySize,
        notes: form.notes || null,
      };
      await api.post('/reservations', payload);
      toast.success('Reservation confirmed!');
      navigate('/reservations');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to create reservation');
    } finally {
      setLoading(false);
    }
  };

  const selectedTable = tables.find(t => t.id === +form.tableId);
  const overCapacity = selectedTable ? form.partySize > selectedTable.capacity : false;

  return (
    <div className="page page--form">
      <div className="page-head">
        <div>
          <div className="crumbs"><Link to="/">Home</Link> › <Link to="/reservations">Reservations</Link> › New</div>
          <h1 className="page-title">New Reservation</h1>
          <p className="page-sub">Choose your table and time. You'll see the price before you confirm.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="panel form-card">
        <div className="form-card-body">
          <div className="form-section-title">Table &amp; game</div>
          <Field label="Table">
            <select className="select" value={form.tableId} onChange={e => setForm(f => ({ ...f, tableId: e.target.value }))} required>
              <option value="">Select a table…</option>
              {tables.map(t => (
                <option key={t.id} value={t.id}>
                  Table #{t.tableNumber} · {t.locationZone} · {t.capacity} seats · €{t.hourlyRate}/hr{t.isVIP ? ' · ★ VIP' : ''}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Board game" hint="optional">
            <select className="select" value={form.boardGameId} onChange={e => setForm(f => ({ ...f, boardGameId: e.target.value }))}>
              <option value="">Decide when we arrive</option>
              {games.map(g => (
                <option key={g.id} value={g.id}>{g.title} · {g.genre} · {g.minPlayers}–{g.maxPlayers} players</option>
              ))}
            </select>
          </Field>

          <div className="form-section-title" style={{ marginTop: '0.5rem' }}>When</div>
          <Field label="Date">
            <input className="input" type="date" value={form.reservationDate} onChange={e => setForm(f => ({ ...f, reservationDate: e.target.value }))} required min={new Date().toISOString().split('T')[0]} />
          </Field>
          <div className="field-row">
            <Field label="Start time">
              <input className="input" type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} required />
            </Field>
            <Field label="End time">
              <input className="input" type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} required />
            </Field>
          </div>

          <div className="form-section-title" style={{ marginTop: '0.5rem' }}>Who</div>
          <Field label="Party size" hint={selectedTable ? `this table seats ${selectedTable.capacity}` : undefined}>
            <input className="input" type="number" value={form.partySize} onChange={e => setForm(f => ({ ...f, partySize: +e.target.value }))} min={1} max={20} required style={overCapacity ? { borderColor: 'var(--bad)' } : undefined} />
          </Field>
          <Field label="Notes" hint="optional">
            <textarea className="textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} maxLength={500} placeholder="Birthday, accessibility needs, anything we should know?" />
          </Field>
        </div>

        <div className="summary">
          <div>
            <div className="summary-label">Estimated total</div>
            <div className="summary-value">
              {estimatedCost !== null ? `€${estimatedCost.toFixed(2)}` : '—'}
              {hours !== null && estimatedCost !== null && <small>{hours % 1 === 0 ? hours : hours.toFixed(1)} hr × €{selectedTable?.hourlyRate}</small>}
            </div>
          </div>
          <div className="summary-actions">
            <button type="button" onClick={() => navigate(-1)} className="btn btn--ghost">Cancel</button>
            <button type="submit" disabled={loading} className="btn btn--primary">{loading ? 'Booking…' : 'Confirm reservation'}</button>
          </div>
        </div>
      </form>
    </div>
  );
}
