import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const [form, setForm] = useState({ email: '', otp: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: otpData } = await api.post('/auth/verify-otp', { email: form.email, otp: form.otp });
      const resetToken = otpData.data.reset_token;
      await api.post('/auth/reset-password', { password: form.password }, { headers: { Authorization: `Bearer ${resetToken}` } });
      toast.success('Password updated successfully!');
      navigate('/login');
    } catch { } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', padding: '1rem' }}>
      <div className="card fade-in" style={{ width: '100%', maxWidth: 400, padding: '2rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>Reset Password</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>Enter OTP and your new password</p>
        <form onSubmit={handleSubmit}>
          {[['Email', 'email', 'email', 'your@email.com'], ['OTP Code', 'otp', 'text', '123456'], ['New Password', 'password', 'password', 'min 8 characters']].map(([label, key, type, ph]) => (
            <div className="form-group" key={key}>
              <label className="form-label">{label}</label>
              <input className="input" type={type} placeholder={ph} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} required />
            </div>
          ))}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
        <Link to="/login" style={{ display: 'block', textAlign: 'center', marginTop: '1rem', color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.875rem' }}>← Back to login</Link>
      </div>
    </div>
  );
}
