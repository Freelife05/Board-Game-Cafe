import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Field } from '../components/Modal';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { username, email, password });
      login(data);
      toast.success('Account created!');
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <div className="panel auth-card">
      <aside className="auth-side">
        <h2>Pull up<em>a chair.</em></h2>
        <p>Create a free account to book tables, pick your games in advance and manage your reservations.</p>
      </aside>
        <form onSubmit={handleSubmit} className="auth-form">
          <h1>Create account</h1>
          <p>It takes less than a minute.</p>
          <Field label="Username">
            <input className="input" value={username} onChange={e => setUsername(e.target.value)} required maxLength={50} placeholder="your_username" autoComplete="username" />
          </Field>
          <Field label="Email">
            <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={100} placeholder="you@example.com" autoComplete="email" />
          </Field>
          <Field label="Password" hint="at least 8 characters">
            <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} placeholder="••••••••" autoComplete="new-password" />
          </Field>
          <button type="submit" disabled={loading} className="btn btn--primary btn--lg btn--block">{loading ? 'Creating…' : 'Create account'}</button>
          <p className="auth-alt">Already a member? <Link to="/login">Sign in</Link></p>
        </form>
      </div>
    </div>
  );
}
