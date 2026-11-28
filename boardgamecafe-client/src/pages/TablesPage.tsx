import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import type { CafeTable, PagedResult } from '../types';
import { useAuth } from '../contexts/AuthContext';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal, { Field } from '../components/Modal';
import Icon from '../components/Icon';

const statusClass = (s: string) => {
  if (s === 'Available') return 'badge--ok';
  if (s === 'Reserved') return 'badge--warn';
  if (s === 'Occupied') return 'badge--bad';
  return 'badge--neutral'; // Maintenance
};

export default function TablesPage() {
  const { isAdmin, user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<PagedResult<CafeTable> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [locationZone, setLocationZone] = useState('');
  const [sortBy, setSortBy] = useState('tablenumber');
  const [descending, setDescending] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<CafeTable | null>(null);
  const [form, setForm] = useState(defaultForm());
  const [deleteId, setDeleteId] = useState<number | null>(null);

  function defaultForm() {
    return { tableNumber: 1, capacity: 4, isVIP: false, hourlyRate: 5, status: 'Available', locationZone: 'Main Hall', description: '' };
  }

  const fetchTables = async () => {
    try {
      const { data: res } = await api.get('/tables', { params: { status, locationZone, page, pageSize: 6, sortBy, descending } });
      setData(res);
    } catch { toast.error('Failed to load tables'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTables(); }, [page, sortBy, descending]);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); fetchTables(); };

  const openCreate = () => { setEditing(null); setForm(defaultForm()); setShowForm(true); };
  const openEdit = (t: CafeTable) => { setEditing(t); setForm({ ...t, description: t.description || '' }); setShowForm(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) { await api.put(`/tables/${editing.id}`, form); toast.success('Table updated'); }
      else { await api.post('/tables', form); toast.success('Table added'); }
      setShowForm(false); fetchTables();
    } catch (err: any) { toast.error(err.response?.data?.detail || 'Failed to save'); }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try { await api.delete(`/tables/${deleteId}`); toast.success('Deleted'); fetchTables(); }
    catch (err: any) { toast.error(err.response?.data?.detail || 'Failed to delete'); }
    finally { setDeleteId(null); }
  };

  const handleReserve = (t: CafeTable) => {
    if (!user) { navigate('/login'); return; }
    navigate(`/reservations/new?tableId=${t.id}`);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="crumbs"><Link to="/">Home</Link> › Tables</div>
          <h1 className="page-title">Tables</h1>
          <p className="page-sub">Small tables for two, big ones for the whole crew, and a VIP lounge when it's a special night.</p>
        </div>
        {isAdmin && <button onClick={openCreate} className="btn btn--primary"><Icon name="plus" /> Add table</button>}
      </div>

      <form onSubmit={handleSearch} className="toolbar">
        <select className="select" value={status} onChange={e => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          <option>Available</option><option>Occupied</option><option>Reserved</option><option>Maintenance</option>
        </select>
        <div className="toolbar-search">
          <input className="input" placeholder="Zone, e.g. Main Hall" value={locationZone} onChange={e => setLocationZone(e.target.value)} maxLength={50} aria-label="Filter by zone" />
        </div>
        <select className="select" value={sortBy} onChange={e => setSortBy(e.target.value)} aria-label="Sort by">
          <option value="tablenumber">Sort: Number</option>
          <option value="capacity">Sort: Capacity</option>
          <option value="hourlyrate">Sort: Rate</option>
        </select>
        <button type="button" onClick={() => setDescending(d => !d)} className="btn btn--soft" aria-label="Toggle sort direction">
          {descending ? '↓ Desc' : '↑ Asc'}
        </button>
        <button type="submit" className="btn btn--primary">Filter</button>
      </form>

      {loading ? (
        <div className="grid grid--tables">{Array.from({ length: 3 }, (_, i) => <div key={i} className="skeleton" style={{ minHeight: 230 }} />)}</div>
      ) : data?.items.length === 0 ? (
        <div className="empty">
          <div className="empty-icon"><Icon name="table" size={22} /></div>
          <h3>No tables match</h3>
          <p>Try another status or zone.</p>
        </div>
      ) : (
        <div className="grid grid--tables">
          {data?.items.map(t => (
            <article key={t.id} className={`card table-card${t.isVIP ? ' is-vip' : ''}`}>
              <div className="table-card-top">
                <div className="table-num">
                  <span>{t.tableNumber}</span>Table #{t.tableNumber}
                  {t.isVIP && <span className="badge badge--gold">VIP</span>}
                </div>
                <span className={`badge ${statusClass(t.status)}`}>{t.status}</span>
              </div>
              <div className="card-body">
                <span className="tag"><Icon name="pin" size={14} /> {t.locationZone}</span>
                <div className="stats-inline">
                  <div><strong>{t.capacity}</strong><span>Seats</span></div>
                  <div><strong>€{t.hourlyRate}</strong><span>Per hour</span></div>
                </div>
                {t.description && <p className="card-desc">{t.description}</p>}
                <div className="card-foot">
                  {t.status === 'Available'
                    ? <button onClick={() => handleReserve(t)} className={`btn btn--sm ${isAdmin ? 'btn--ghost' : 'btn--primary'}`}>Reserve</button>
                    : <span className="count">Not bookable right now</span>}
                  {isAdmin && (
                    <div className="admin-actions">
                      <button onClick={() => openEdit(t)} className="icon-btn" aria-label={`Edit table ${t.tableNumber}`} title="Edit"><Icon name="edit" size={14} /></button>
                      <button onClick={() => setDeleteId(t.id)} className="icon-btn icon-btn--danger" aria-label={`Delete table ${t.tableNumber}`} title="Delete"><Icon name="trash" size={14} /></button>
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
          <p className="count">{data.totalCount} tables</p>
        </div>
      )}

      {deleteId !== null && (
        <ConfirmDialog
          title="Delete table?"
          message="This table will be removed. This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}

      {showForm && (
        <Modal
          title={editing ? `Edit table #${editing.tableNumber}` : 'Add a table'}
          onClose={() => setShowForm(false)}
          onSubmit={handleSubmit}
          submitLabel={editing ? 'Save changes' : 'Add table'}
        >
          <div className="field-row">
            <Field label="Table number">
              <input className="input" type="number" value={form.tableNumber} onChange={e => setForm(f => ({ ...f, tableNumber: +e.target.value }))} required min={1} />
            </Field>
            <Field label="Capacity" hint="seats">
              <input className="input" type="number" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: +e.target.value }))} required min={1} max={20} />
            </Field>
          </div>
          <div className="field-row">
            <Field label="Hourly rate" hint="€">
              <input className="input" type="number" step="0.5" value={form.hourlyRate} onChange={e => setForm(f => ({ ...f, hourlyRate: +e.target.value }))} min={0} />
            </Field>
            <Field label="Status">
              <select className="select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option>Available</option><option>Occupied</option><option>Reserved</option><option>Maintenance</option>
              </select>
            </Field>
          </div>
          <Field label="Location zone" hint="area of the cafe">
            <input className="input" value={form.locationZone} onChange={e => setForm(f => ({ ...f, locationZone: e.target.value }))} required maxLength={50} />
          </Field>
          <Field label="Description" hint="optional">
            <textarea className="textarea" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} maxLength={200} />
          </Field>
          <label className="check">
            <input type="checkbox" checked={form.isVIP} onChange={e => setForm(f => ({ ...f, isVIP: e.target.checked }))} />
            VIP table
          </label>
        </Modal>
      )}
    </div>
  );
}
