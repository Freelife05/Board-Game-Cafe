import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Field } from '../components/Modal';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <div className="panel auth-card">
      <aside className="auth-side">
        <h2>Your table<em>is waiting.</em></h2>
        <p>Sign in to book tables, reserve games and keep track of your upcoming game nights.</p>
      </aside>
        <form onSubmit={handleSubmit} className="auth-form">
          <h1>Sign in</h1>
          <p>Good to see you again.</p>
          <Field label="Email">
            <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={100} placeholder="you@example.com" autoComplete="email" />
          </Field>
          <Field label="Password">
            <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••" autoComplete="current-password" />
          </Field>
          <button type="submit" disabled={loading} className="btn btn--primary btn--lg btn--block">{loading ? 'Signing in…' : 'Sign in'}</button>
          <p className="auth-alt">New here? <Link to="/register">Create an account</Link></p>
        </form>
      </div>
    </div>
  );
}
