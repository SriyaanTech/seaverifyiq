import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiUrl } from '../../URL';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const navigate = useNavigate();
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ show: false, message: '', type: '' });

    try {
      const response = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setAlert({ show: true, message: 'Success! Logging you in...', type: 'success' });
        
        // Save the token and user data into localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        console.log("Logged in user identity:", data.user.role);
        navigate('/admin/dashboard');
      } else {
        setAlert({ show: true, message: data.error || 'Login failed.', type: 'danger' });
      }
    } catch (error) {
      console.error(error);
      setAlert({ show: true, message: 'Unable to connect to the server.', type: 'danger' });
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100" style={{ backgroundColor: '#f4f7f6' }}>
      <div className="card p-4 w-100 border-0 shadow-sm" style={{ maxWidth: '400px', borderRadius: '12px' }}>
        <div className="text-center mb-4">
          <h2 style={{ color: '#1a365d', fontWeight: '700' }}>SeaVerifyIQ</h2>
          <p className="text-muted">Sign in to your dashboard</p>
        </div>

        {alert.show && (
          <div className={`alert alert-${alert.type}`} role="alert">
            {alert.message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" class="form-label">Email Address</label>
            <input type="email" className="form-control" id="email" value={formData.email} onChange={handleChange} required placeholder="name@example.com" />
          </div>

          <div className="mb-4">
            <label htmlFor="password" class="form-label">Password</label>
            <input type="password" className="form-control" id="password" value={formData.password} onChange={handleChange} required placeholder="••••••••" />
          </div>

          <button type="submit" className="btn w-100 py-2 text-white mb-3" style={{ backgroundColor: '#1a365d' }}>
            Sign In
          </button>
        </form>

        <div className="text-center">
          <small className="text-muted">Don't have an account? <Link to="/register" className="text-decoration-none">Register here</Link></small>
        </div>
      </div>
    </div>
  );
}