import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import type { Reservation, PagedResult } from '../types';
import { useAuth } from '../contexts/AuthContext';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal, { Field } from '../components/Modal';
import Icon from '../components/Icon';

interface EditReservationForm {
  tableId: number;
  boardGameId: string;
  reservationDate: string;
  startTime: string;
  endTime: string;
  partySize: number;
  status: string;
  notes: string;
}

const statusClass = (s: string) => {
  if (s === 'Confirmed') return 'badge--ok';
  if (s === 'Cancelled') return 'badge--bad';
  return 'badge--warn';
};

const hhmm = (t: string) => t.slice(0, 5);

export default function ReservationsPage() {
  const { isAdmin } = useAuth();
  const [data, setData] = useState<PagedResult<Reservation> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [descending, setDescending] = useState(true);
  const [editing, setEditing] = useState<Reservation | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<EditReservationForm>({
    tableId: 0, boardGameId: '', reservationDate: '', startTime: '',
    endTime: '', partySize: 1, status: 'Pending', notes: '',
  });
  const [games, setGames] = useState<{ id: number; title: string }[]>([]);
  const [tables, setTables] = useState<{ id: number; tableNumber: number }[]>([]);

  const fetchReservations = async () => {
    try {
      const endpoint = isAdmin ? '/reservations' : '/reservations/my';
      const params = isAdmin ? { status, date: date || undefined, page, pageSize: 8, sortBy, descending } : { page, pageSize: 8, descending };
      const { data: res } = await api.get(endpoint, { params });
      setData(res);
    } catch { toast.error('Failed to load reservations'); }
    finally { setLoading(false); }
  };

  const fetchDropdowns = async () => {
    try {
      const [gr, tr] = await Promise.all([
        api.get('/boardgames', { params: { pageSize: 100 } }),
        api.get('/tables', { params: { pageSize: 100 } }),
      ]);
      setGames(gr.data.items);
      setTables(tr.data.items);
    } catch { }
  };

  useEffect(() => { fetchReservations(); }, [page, sortBy, descending, isAdmin]);
  useEffect(() => { fetchDropdowns(); }, []);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); fetchReservations(); };

  const openEdit = (r: Reservation) => {
    setEditing(r);
    setForm({
      tableId: r.tableId,
      boardGameId: r.boardGameId ? String(r.boardGameId) : '',
      reservationDate: r.reservationDate.split('T')[0],
      startTime: r.startTime,
      endTime: r.endTime,
      partySize: r.partySize,
      status: r.status,
      notes: r.notes ?? '',
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const payload = { ...form, boardGameId: form.boardGameId ? +form.boardGameId : null, reservationDate: form.reservationDate + 'T00:00:00.000Z' };
      await api.put(`/reservations/${editing.id}`, payload);
      toast.success('Reservation updated');
      setEditing(null);
      fetchReservations();
    } catch (err: any) { toast.error(err.response?.data?.detail || 'Failed to update'); }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try { await api.delete(`/reservations/${deleteId}`); toast.success('Deleted'); fetchReservations(); }
    catch (err: any) { toast.error(err.response?.data?.detail || 'Failed to delete'); }
    finally { setDeleteId(null); }
  };

  return (
    <div className="page page--narrow">
      <div className="page-head">
        <div>
          <div className="crumbs"><Link to="/">Home</Link> › Reservations</div>
          <h1 className="page-title">{isAdmin ? 'All Reservations' : 'My Reservations'}</h1>
        </div>
        {!isAdmin && <Link to="/reservations/new" className="btn btn--primary"><Icon name="plus" /> New reservation</Link>}
      </div>

      <form onSubmit={handleSearch} className="toolbar">
        {isAdmin && (
          <select className="select" value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="">All statuses</option>
            <option>Confirmed</option><option>Pending</option><option>Cancelled</option>
          </select>
        )}
        {isAdmin && <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} aria-label="Filter by date" />}
        {isAdmin && (
          <select className="select" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort by">
            <option value="date">Sort: Date</option>
            <option value="status">Sort: Status</option>
            <option value="totalcost">Sort: Cost</option>
          </select>
        )}
        <button type="button" onClick={() => setDescending(d => !d)} className="btn btn--soft">
          {descending ? '↓ Newest first' : '↑ Oldest first'}
        </button>
        {isAdmin && <button type="submit" className="btn btn--primary">Filter</button>}
      </form>

      {loading ? (
        <div className="grid">{Array.from({ length: 3 }, (_, i) => <div key={i} className="skeleton" style={{ minHeight: 104 }} />)}</div>
      ) : data?.items.length === 0 ? (
        <div className="empty">
          <div className="empty-icon"><Icon name="calendar" size={22} /></div>
          <h3>No reservations yet</h3>
          <p>{isAdmin ? 'Nothing matches these filters.' : 'Book a table and it will show up here.'}</p>
          {!isAdmin && <Link to="/reservations/new" className="btn btn--primary">Book a table</Link>}
        </div>
      ) : (
        <div className="panel res-panel">
          <div className="panel-head"><span>Reservation</span><span>Total</span></div>
          {data?.items.map(r => {
            const d = new Date(r.reservationDate);
            return (
              <article key={r.id} className="res">
                <div className="res-date">
                  <span>{d.toLocaleDateString(undefined, { month: 'short' })}</span>
                  <strong>{d.getDate()}</strong>
                  <small>{d.toLocaleDateString(undefined, { weekday: 'short' })}</small>
                </div>
                <div className="res-main">
                  <div className="res-title">
                    <h3>Table #{r.tableNumber}</h3>
                    <span className={`badge ${statusClass(r.status)}`}>{r.status}</span>
                  </div>
                  <div className="tags">
                    <span className="tag"><Icon name="clock" size={14} /> {hhmm(r.startTime)} – {hhmm(r.endTime)}</span>
                    <span className="tag"><Icon name="user" size={14} /> Party of {r.partySize}</span>
                    {r.boardGameTitle && <span className="tag"><Icon name="dice" size={14} /> {r.boardGameTitle}</span>}
                  </div>
                  {r.notes && <p className="res-note">“{r.notes}”</p>}
                </div>
                <div className="res-side">
                  <div style={{ textAlign: 'right' }}>
                    <div className="price">€{r.totalCost.toFixed(2)}</div>
                    {isAdmin && <div className="res-user">{r.userName} · #{r.id}</div>}
                  </div>
                  <div className="admin-actions">
                    <button onClick={() => openEdit(r)} className="icon-btn" aria-label={`Edit reservation ${r.id}`} title="Edit"><Icon name="edit" size={14} /></button>
                    <button onClick={() => setDeleteId(r.id)} className="icon-btn icon-btn--danger" aria-label={`Delete reservation ${r.id}`} title="Delete"><Icon name="trash" size={14} /></button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {data && data.totalCount > 0 && (
        <div className="list-foot">
          <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
          <p className="count">{data.totalCount} reservations</p>
        </div>
      )}

      {deleteId !== null && (
        <ConfirmDialog
          title="Delete reservation?"
          message="This reservation will be permanently removed. This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}

      {editing && (
        <Modal
          title={`Edit reservation #${editing.id}`}
          onClose={() => setEditing(null)}
          onSubmit={handleUpdate}
          submitLabel="Save changes"
        >
          <div className="field-row">
            <Field label="Table">
              <select className="select" value={form.tableId} onChange={e => setForm(f => ({ ...f, tableId: +e.target.value }))} required>
                {tables.map(t => <option key={t.id} value={t.id}>Table #{t.tableNumber}</option>)}
              </select>
            </Field>
            <Field label="Game" hint="optional">
              <select className="select" value={form.boardGameId} onChange={e => setForm(f => ({ ...f, boardGameId: e.target.value }))}>
                <option value="">No game</option>
                {games.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Date">
            <input className="input" type="date" value={form.reservationDate} onChange={e => setForm(f => ({ ...f, reservationDate: e.target.value }))} required />
          </Field>
          <div className="field-row">
            <Field label="Start">
              <input className="input" type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} required />
            </Field>
            <Field label="End">
              <input className="input" type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} required />
            </Field>
          </div>
          <div className="field-row">
            <Field label="Party size">
              <input className="input" type="number" value={form.partySize} onChange={e => setForm(f => ({ ...f, partySize: +e.target.value }))} min={1} max={20} required />
            </Field>
            {isAdmin && (
              <Field label="Status">
                <select className="select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} required>
                  <option>Confirmed</option><option>Pending</option><option>Cancelled</option>
                </select>
              </Field>
            )}
          </div>
          <Field label="Notes" hint="optional">
            <textarea className="textarea" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} maxLength={500} />
          </Field>
        </Modal>
      )}
    </div>
  );
}
