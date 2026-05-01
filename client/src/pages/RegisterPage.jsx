import { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters');
    }
    try {
      const { data } = await api.post('/auth/register', form);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="container" style={{ paddingTop: 40, maxWidth: 480 }}>
      <h1 className="page-title">Register</h1>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Name</label>
            <input className="input" name="name" value={form.name} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Email</label>
            <input className="input" name="email" value={form.email} onChange={handleChange} type="email" />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" name="password" value={form.password} onChange={handleChange} type="password" />
          </div>
          <div className="field">
            <label>Role</label>
            <select className="select" name="role" value={form.role} onChange={handleChange}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {error && <div className="error">{error}</div>}
          <button className="button" type="submit">Register</button>
        </form>
        <p style={{ marginTop: 16 }}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
