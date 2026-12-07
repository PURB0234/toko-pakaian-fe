import { useState } from 'react';
import { authApi } from './api';

export default function LoginPage({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ username: '', password: '', role: 'admin' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const data = await authApi.login({ username: form.username, password: form.password });
        localStorage.setItem('token', data.token);
        onLogin();
      } else {
        await authApi.register(form);
        setSuccessMsg('Registrasi berhasil! Silakan login.');
        setMode('login');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.title}>🛍️ Toko Pakaian</h2>
        <div style={styles.tabs}>
          <button
            style={{ ...styles.tab, ...(mode === 'login' ? styles.tabActive : {}) }}
            onClick={() => { setMode('login'); setError(''); setSuccessMsg(''); }}
          >
            Login
          </button>
          <button
            style={{ ...styles.tab, ...(mode === 'register' ? styles.tabActive : {}) }}
            onClick={() => { setMode('register'); setError(''); setSuccessMsg(''); }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Username</label>
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            style={styles.input}
            placeholder="Username"
            required
          />

          <label style={styles.label}>Password</label>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            style={styles.input}
            placeholder="Password"
            required
          />

          {mode === 'register' && (
            <>
              <label style={styles.label}>Role</label>
              <select name="role" value={form.role} onChange={handleChange} style={styles.input}>
                <option value="admin">admin</option>
                <option value="user">user</option>
              </select>
            </>
          )}

          {error && <p style={styles.error}>{error}</p>}
          {successMsg && <p style={styles.success}>{successMsg}</p>}

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Loading...' : mode === 'login' ? 'Login' : 'Register'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f0f2f5',
  },
  card: {
    background: '#fff',
    borderRadius: 10,
    padding: '36px 40px',
    width: 360,
    boxShadow: '0 2px 16px rgba(0,0,0,0.1)',
  },
  title: { textAlign: 'center', marginBottom: 20, color: '#333' },
  tabs: { display: 'flex', marginBottom: 20, borderBottom: '2px solid #eee' },
  tab: {
    flex: 1,
    padding: '8px 0',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: 15,
    color: '#888',
    fontWeight: 500,
  },
  tabActive: { color: '#4f8ef7', borderBottom: '2px solid #4f8ef7' },
  form: { display: 'flex', flexDirection: 'column', gap: 10 },
  label: { fontSize: 13, color: '#555', fontWeight: 600 },
  input: {
    padding: '9px 12px',
    borderRadius: 6,
    border: '1px solid #ddd',
    fontSize: 14,
    outline: 'none',
  },
  btn: {
    marginTop: 8,
    padding: '10px',
    background: '#4f8ef7',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    fontSize: 15,
    cursor: 'pointer',
    fontWeight: 600,
  },
  error: { color: '#e53935', fontSize: 13, margin: 0 },
  success: { color: '#43a047', fontSize: 13, margin: 0 },
};
