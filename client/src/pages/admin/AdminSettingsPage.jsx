import React, { useEffect, useState } from 'react';
import { Lock, Save, Upload } from 'lucide-react';
import api from '../../services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import { resolveAssetUrl } from '../../utils/formatters.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

const AdminSettingsPage = () => {
  const { admin, setAdmin } = useAuth();
  const { refreshSiteData } = useSite();

  const [companyInfo, setCompanyInfo] = useState(null);
  const [settings, setSettings] = useState(null);
  const [integrations, setIntegrations] = useState({ smtpConfigured: false, cloudinaryConfigured: false });
  const [loading, setLoading] = useState(true);
  const [savingCompany, setSavingCompany] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Profile & Password
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');

  useEffect(() => {
    api
      .get('/admin/settings')
      .then(({ data }) => {
        setCompanyInfo(data.companyInfo);
        setSettings(data.settings);
        setIntegrations({
          smtpConfigured: data.smtpConfigured,
          cloudinaryConfigured: data.cloudinaryConfigured
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (admin) {
      setProfileForm({ name: admin.name || '', email: admin.email || '' });
    }
  }, [admin]);

  const handleLogoUpload = async (file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', 'cms/logo');
    try {
      const { data } = await api.post('/admin/content/upload', formData);
      setCompanyInfo((prev) => ({ ...prev, logo: data.asset }));
      setFeedback('Logo uploaded. Click Save Company & Site Settings to publish.');
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Logo upload failed.');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingCompany(true);
    setFeedback('');
    try {
      const { data } = await api.put('/admin/settings', { companyInfo, settings });
      setCompanyInfo(data.companyInfo);
      setSettings(data.settings);
      await refreshSiteData();
      setFeedback('Company, language, and notification settings updated.');
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Failed to save settings.');
    } finally {
      setSavingCompany(false);
    }
  };

  const toggleLanguage = (code) => {
    setSettings((prev) => {
      const current = prev.enabledLanguages || ['en', 'fr', 'zh'];
      const exists = current.includes(code);
      if (exists && current.length <= 1) return prev;
      const next = exists ? current.filter((c) => c !== code) : [...current, code];
      const nextDefault = next.includes(prev.defaultLanguage) ? prev.defaultLanguage : next[0];
      return { ...prev, enabledLanguages: next, defaultLanguage: nextDefault };
    });
  };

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
      if (data.token) {
        localStorage.setItem('chembros_admin_token', data.token);
      }
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordMsg('Password updated successfully.');
    } catch (err) {
      setPasswordMsg(err.response?.data?.message || 'Could not update password.');
    }
  };

  if (loading || !companyInfo || !settings) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="rounded border border-[#4D8985]/40 bg-[#4D8985]/10 px-4 py-2.5 text-xs font-medium text-[#183153]">
          {feedback}
        </div>
      )}

      {/* Company, Language & Notification Settings */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-corporate min-w-0 space-y-4 p-4 sm:p-5 lg:col-span-7">
            <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">
              Company Information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Company Name</label>
                <input
                  type="text"
                  value={companyInfo.name || ''}
                  onChange={(e) => setCompanyInfo({ ...companyInfo, name: e.target.value })}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Phone Number</label>
                <input
                  type="text"
                  value={companyInfo.phone || ''}
                  onChange={(e) => setCompanyInfo({ ...companyInfo, phone: e.target.value })}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Business Email</label>
                <input
                  type="email"
                  value={companyInfo.email || ''}
                  onChange={(e) => setCompanyInfo({ ...companyInfo, email: e.target.value })}
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Sales Email</label>
                <input
                  type="email"
                  value={companyInfo.salesEmail || ''}
                  onChange={(e) => setCompanyInfo({ ...companyInfo, salesEmail: e.target.value })}
                  className="input-corporate"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#183153]">LinkedIn URL</label>
                <input
                  type="url"
                  value={companyInfo.socialLinks?.linkedin || ''}
                  onChange={(e) =>
                    setCompanyInfo({
                      ...companyInfo,
                      socialLinks: { ...companyInfo.socialLinks, linkedin: e.target.value }
                    })
                  }
                  className="input-corporate"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Company Address (EN)</label>
                <input
                  type="text"
                  value={companyInfo.address?.en || ''}
                  onChange={(e) =>
                    setCompanyInfo({
                      ...companyInfo,
                      address: { ...companyInfo.address, en: e.target.value }
                    })
                  }
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Address (FR)</label>
                <input
                  type="text"
                  value={companyInfo.address?.fr || ''}
                  onChange={(e) =>
                    setCompanyInfo({
                      ...companyInfo,
                      address: { ...companyInfo.address, fr: e.target.value }
                    })
                  }
                  className="input-corporate"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Address (ZH)</label>
                <input
                  type="text"
                  value={companyInfo.address?.zh || ''}
                  onChange={(e) =>
                    setCompanyInfo({
                      ...companyInfo,
                      address: { ...companyInfo.address, zh: e.target.value }
                    })
                  }
                  className="input-corporate"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#183153]">Company Logo</label>
              <div className="flex items-center gap-4">
                {companyInfo.logo?.url && (
                  <img
                    src={resolveAssetUrl(companyInfo.logo.url)}
                    alt="Company logo"
                    className="h-10 w-auto rounded border border-[#E3E8ED] p-1"
                  />
                )}
                <label className="btn-outline cursor-pointer text-xs">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Logo</span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.svg"
                    className="hidden"
                    onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-6 lg:col-span-5">
            <div className="card-corporate space-y-4 p-4 sm:p-5">
              <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">
                Multilingual Settings
              </h2>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">Default Website Language</label>
                <select
                  value={settings.defaultLanguage}
                  onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
                  className="input-corporate"
                >
                  {(settings.enabledLanguages || ['en', 'fr', 'zh']).map((code) => (
                    <option key={code} value={code}>
                      {code === 'en' ? 'English (EN)' : code === 'fr' ? 'Français (FR)' : '中文 (ZH)'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold text-[#183153]">Enabled Public Languages</p>
                <div className="space-y-1.5 text-xs">
                  {[
                    { code: 'en', label: 'English (EN)' },
                    { code: 'fr', label: 'Français (FR)' },
                    { code: 'zh', label: '中文 (ZH)' }
                  ].map((item) => (
                    <label key={item.code} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={(settings.enabledLanguages || []).includes(item.code)}
                        onChange={() => toggleLanguage(item.code)}
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="card-corporate space-y-4 p-5">
              <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">
                Notifications & Storage Status
              </h2>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={settings.notifications?.emailOnInquiry !== false}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: { ...settings.notifications, emailOnInquiry: e.target.checked }
                    })
                  }
                />
                <span>Email notification on new customer inquiry</span>
              </label>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={settings.notifications?.emailOnLowStock !== false}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: { ...settings.notifications, emailOnLowStock: e.target.checked }
                    })
                  }
                />
                <span>Alert notifications on low / out-of-stock products</span>
              </label>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183153]">
                  Notification Recipient Email
                </label>
                <input
                  type="email"
                  value={settings.notifications?.notificationEmail || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: { ...settings.notifications, notificationEmail: e.target.value }
                    })
                  }
                  className="input-corporate"
                />
              </div>
              <div className="rounded bg-[#F5F7F9] p-3 text-[11px] text-[#687583]">
                <p>
                  SMTP Email Relay:{' '}
                  <strong className="text-[#183153]">
                    {integrations.smtpConfigured ? 'Configured' : 'Local Safe Mode (configure in server/.env)'}
                  </strong>
                </p>
                <p className="mt-1">
                  Cloudinary Storage:{' '}
                  <strong className="text-[#183153]">
                    {integrations.cloudinaryConfigured ? 'Connected' : 'Local Disk Fallback (/uploads)'}
                  </strong>
                </p>
              </div>
            </div>
          </div>
        </div>

        <button type="submit" disabled={savingCompany} className="btn-primary">
          <Save className="h-4 w-4" />
          <span>{savingCompany ? 'Saving...' : 'Save Company & Site Settings'}</span>
        </button>
      </form>

      {/* Admin Profile & Change Password */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleProfileSave} className="card-corporate space-y-4 p-5">
          <h2 className="section-heading-bar text-sm font-bold uppercase text-[#183153]">Admin Profile</h2>
          {profileMsg && <p className="text-xs font-medium text-[#315B85]">{profileMsg}</p>}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Full Name</label>
            <input
              type="text"
              required
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="input-corporate"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Email Address</label>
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
          <h2 className="section-heading-bar flex items-center gap-2 text-sm font-bold uppercase text-[#183153]">
            <Lock className="h-4 w-4 text-[#4D8985]" />
            <span>Change Password</span>
          </h2>
          {passwordMsg && <p className="text-xs font-medium text-[#315B85]">{passwordMsg}</p>}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Current Password</label>
            <input
              type="password"
              required
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              className="input-corporate"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              className="input-corporate"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183153]">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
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
    </div>
  );
};

export default AdminSettingsPage;
