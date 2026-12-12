import React, { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import api, { setCsrfToken } from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const AdminAccountPage = () => {
  const { admin, setAdmin } = useAuth();
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');

  useEffect(() => {
    if (admin) {
      setProfileForm({ name: admin.name || '', email: admin.email || '' });
    }
  }, [admin]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      const { data } = await api.put('/auth/profile', profileForm);
      setAdmin(data.admin);
      setProfileMsg('Profile saved.');
    } catch (err) {
      setProfileMsg(err.response?.data?.message || 'Could not update profile.');
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setPasswordMsg('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return setPasswordMsg('New passwords do not match.');
    }
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      if (data.csrfToken) setCsrfToken(data.csrfToken);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordMsg('Password updated successfully.');
    } catch (err) {
      setPasswordMsg(err.response?.data?.message || 'Could not update password.');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={handleProfileSave} className="card-corporate space-y-4 p-5">
        <h2 className="section-heading-bar text-sm font-bold uppercase text-[#1F2430]">Admin Profile</h2>
        {profileMsg && <p className="text-xs font-medium text-[#D7262E]">{profileMsg}</p>}
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#1F2430]">Full Name</label>
          <input
            type="text"
            required
            value={profileForm.name}
            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            className="input-corporate"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#1F2430]">Email Address</label>
          <input
            type="email"
            required
            value={profileForm.email}
            onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
            className="input-corporate"
          />
        </div>
        <button type="submit" className="btn-outline text-xs">
          Update Profile
        </button>
      </form>

      <form onSubmit={handlePasswordSave} className="card-corporate space-y-4 p-5">
        <h2 className="section-heading-bar flex items-center gap-2 text-sm font-bold uppercase text-[#1F2430]">
          <Lock className="h-4 w-4 text-[#D7262E]" />
          <span>Change Password</span>
        </h2>
        {passwordMsg && <p className="text-xs font-medium text-[#D7262E]">{passwordMsg}</p>}
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#1F2430]">Current Password</label>
          <input
            type="password"
            required
            value={passwordForm.currentPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
            className="input-corporate"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#1F2430]">New Password</label>
          <input
            type="password"
            required
            minLength={10}
            value={passwordForm.newPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
            className="input-corporate"
          />
          <p className="mt-1 text-[11px] text-[#5B6270]">
            Minimum 10 characters with uppercase, lowercase, number, and special character.
          </p>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#1F2430]">Confirm New Password</label>
          <input
            type="password"
            required
            minLength={10}
            value={passwordForm.confirmPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
            className="input-corporate"
          />
        </div>
        <button type="submit" className="btn-navy text-xs">
          Change Password
        </button>
      </form>
    </div>
  );
};

export default AdminAccountPage;
