import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import BrandLogo from '../../components/common/BrandLogo.jsx';
import SeoHead from '../../components/common/SeoHead.jsx';

const AdminLoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const destination = location.state?.from?.pathname || '/admin/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F5F7] px-4 py-10">
      <SeoHead title="Administrator Sign In" noindex />
      <div className="w-full max-w-md rounded border border-[#E4E7EC] bg-white p-5 shadow-subtle sm:p-8">
        <div className="mb-6 flex justify-center">
          <BrandLogo companyName="Chembros Pharma" subtitle="Administration Portal" variant="dark" />
        </div>

        <h1 className="text-center text-xl font-bold text-[#1F2430]">Administrator Sign In</h1>
        <p className="mt-1 text-center text-xs text-[#5B6270]">
          Sign in with your authorized administrator credentials to manage products, inquiries, and website content.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#1F2430]">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6270]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@company.com"
                className="input-corporate pl-9"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#1F2430]">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6270]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input-corporate pl-9"
              />
            </div>
          </div>

          <div className="flex items-center justify-end">
            <Link to="/admin/forgot-password" className="text-xs font-medium text-[#D7262E] hover:underline">
              Forgot password?
            </Link>
          </div>

          <button type="submit" disabled={submitting} className="btn-navy w-full justify-center py-2.5">
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E4E7EC] pt-4 text-center">
          <Link to="/" className="text-xs font-medium text-[#5B6270] hover:text-[#1F2430]">
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
