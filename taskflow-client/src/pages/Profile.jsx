import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getProfile, updateProfile } from '../services/api';
import './Profile.css';

export default function Profile() {
  const navigate = useNavigate();
  const { user, loginUser } = useAuth();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  
  // Base details
  const [joinDate, setJoinDate] = useState('');
  
  // Forms state
  const [profileForm, setProfileForm] = useState({ username: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await getProfile();
      setProfileForm({
        username: res.data.username,
        email: res.data.email
      });
      if (res.data.createdAt) {
        setJoinDate(new Date(res.data.createdAt).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }));
      }
    } catch (err) {
      addToast('Failed to load profile details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await updateProfile({
        username: profileForm.username,
        email: profileForm.email
      });
      loginUser(res.data);
      addToast('Profile information updated!', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return addToast('New passwords do not match.', 'error');
    }
    
    setSavingPassword(true);
    try {
      const res = await updateProfile({
        username: profileForm.username,
        email: profileForm.email,
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      loginUser(res.data);
      addToast('Password changed successfully!', 'success');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to change password.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <div className="profile-loading"><div className="spinner"></div></div>;

  return (
    <div className="profile-wrapper">
      <nav className="dash-nav">
        <div className="dash-nav-brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="var(--accent-primary)"/>
            <path d="M8 10H14V22H8V10Z" fill="white" opacity="0.8"/>
            <path d="M18 8H24V18H18V8Z" fill="white"/>
            <path d="M18 20H24V24H18V20Z" fill="white" opacity="0.5"/>
          </svg>
          <span>TaskFlow</span>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/')}>← Back</button>
      </nav>

      <main className="profile-container animate-fade">
        <div className="profile-grid">
          
          {/* Left Column: User Overview */}
          <section className="profile-overview-card">
            <div className="profile-avatar">
              {profileForm.username.charAt(0).toUpperCase()}
            </div>
            <h2 className="profile-name">{profileForm.username}</h2>
            <p className="profile-email">{profileForm.email}</p>
            {joinDate && <div className="profile-badge">Member since {joinDate}</div>}
          </section>

          {/* Right Column: Edit Forms */}
          <div className="profile-forms-column">
            
            {/* Profile Info Form */}
            <section className="profile-edit-card">
              <h3>Account Information</h3>
              <p className="section-desc">Update your personal details and public profile.</p>
              
              <form onSubmit={handleProfileSubmit}>
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    className="input"
                    value={profileForm.username}
                    onChange={(e) => setProfileForm({...profileForm, username: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    className="input"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                    required
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                    {savingProfile ? 'Updating...' : 'Update Info'}
                  </button>
                </div>
              </form>
            </section>

            {/* Password Form */}
            <section className="profile-edit-card security-card">
              <h3>Security & Password</h3>
              <p className="section-desc">Ensure your account is using a long, random password to stay secure.</p>
              
              <form onSubmit={handlePasswordSubmit}>
                <div className="form-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    className="input"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      className="input"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="form-group">
                    <label>Confirm Password</label>
                    <input
                      type="password"
                      className="input"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-accent" disabled={savingPassword}>
                    {savingPassword ? 'Changing...': 'Change Password'}
                  </button>
                </div>
              </form>
            </section>

          </div>
        </div>
      </main>
    </div>
  );
}
