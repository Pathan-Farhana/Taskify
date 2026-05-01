import { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login', form);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="container" style={{ paddingTop: 40, maxWidth: 480 }}>
      <h1 className="page-title">Login</h1>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Email</label>
            <input className="input" name="email" value={form.email} onChange={handleChange} type="email" />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" name="password" value={form.password} onChange={handleChange} type="password" />
          </div>
          {error && <div className="error">{error}</div>}
          <button className="button" type="submit">Login</button>
        </form>
        <p style={{ marginTop: 16 }}>
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
