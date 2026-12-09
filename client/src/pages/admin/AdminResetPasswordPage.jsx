import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import api from '../../services/api.js';
import BrandLogo from '../../components/common/BrandLogo.jsx';

const AdminResetPasswordPage = () => {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password.length < 8) {
      return setError('Password must be at least 8 characters long.');
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match.');
    }

    setSubmitting(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${encodeURIComponent(token)}`, { password });
      setMessage(data.message);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Reset link is invalid or has expired.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7F9] px-4 py-10">
      <div className="w-full max-w-md rounded border border-[#E3E8ED] bg-white p-5 shadow-subtle sm:p-8">
        <div className="mb-6 flex justify-center">
          <BrandLogo companyName="Chembros Pharma" subtitle="Administration Portal" variant="dark" />
        </div>
        <h1 className="text-center text-xl font-bold text-[#183153]">Set New Password</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {message && (
            <div className="rounded border border-[#4D8985]/40 bg-[#4D8985]/10 px-3.5 py-2.5 text-xs text-[#183153]">
              {message}
            </div>
          )}
          {error && (
            <div className="rounded border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">{error}</div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">New Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687583]" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-corporate pl-9"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687583]" />
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-corporate pl-9"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-navy w-full justify-center py-2.5">
            {submitting ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E3E8ED] pt-4 text-center">
          <Link to="/admin/login" className="text-xs font-medium text-[#315B85] hover:underline">
            Return to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminResetPasswordPage;
