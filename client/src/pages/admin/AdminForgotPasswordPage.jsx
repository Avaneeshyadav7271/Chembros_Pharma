import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import api from '../../services/api.js';
import BrandLogo from '../../components/common/BrandLogo.jsx';

const AdminForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process reset request.');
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
        <h1 className="text-center text-xl font-bold text-[#183153]">Forgot Password</h1>
        <p className="mt-1 text-center text-xs text-[#687583]">
          Enter your administrator email address to receive a password reset link.
        </p>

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
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687583]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-corporate pl-9"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-navy w-full justify-center py-2.5">
            {submitting ? 'Sending...' : 'Send Reset Instructions'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E3E8ED] pt-4 text-center">
          <Link to="/admin/login" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#315B85] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminForgotPasswordPage;
