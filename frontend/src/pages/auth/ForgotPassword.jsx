import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setOtp(data.otp);
      toast.success('OTP generated! Check below (dev mode).');
    } catch { } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', padding: '1rem' }}>
      <div className="card fade-in" style={{ width: '100%', maxWidth: 400, padding: '2rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>Forgot Password</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>Enter your email to get an OTP</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="input" type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Sending...' : 'Get OTP'}
          </button>
        </form>
        {otp && (
          <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#10b98122', border: '1px solid #10b98144', borderRadius: 'var(--radius-sm)', color: '#10b981' }}>
            <strong>Your OTP (dev mode):</strong> {otp}
          </div>
        )}
        <Link to="/reset-password" style={{ display: 'block', textAlign: 'center', marginTop: '1rem', color: 'var(--accent)', textDecoration: 'none', fontSize: '0.875rem' }}>Enter OTP & reset password →</Link>
        <Link to="/login" style={{ display: 'block', textAlign: 'center', marginTop: '0.5rem', color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.875rem' }}>← Back to login</Link>
      </div>
    </div>
  );
}
