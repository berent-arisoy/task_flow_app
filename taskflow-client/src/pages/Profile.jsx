import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getProfile, updateProfile } from '../services/api';
import './Profile.css';

export default function Profile() {
  const navigate = useNavigate();
  const { user, loginUser } = useAuth(); // loginUser can update the context state with the new token
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    newPasswordConfirm: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await getProfile();
      setFormData(prev => ({
        ...prev,
        username: res.data.username,
        email: res.data.email
      }));
    } catch (err) {
      setError('Failed to load profile details.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword && formData.newPassword !== formData.newPasswordConfirm) {
      return setError('New passwords do not match.');
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updateData = {
        username: formData.username,
        email: formData.email,
        currentPassword: formData.currentPassword || null,
        newPassword: formData.newPassword || null,
      };

      const res = await updateProfile(updateData);
      // The API returns a new token and user details after a successful update
      loginUser(res.data);
      addToast('Profile updated successfully!', 'success');
      
      // Clear password fields
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        newPasswordConfirm: ''
      }));
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="profile-loading">Loading profile...</div>;

  return (
    <div className="profile-page">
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

      <main className="profile-main animate-fade">
        <div className="profile-card">
          <h2>User Profile</h2>

          <form onSubmit={handleSubmit} className="profile-form">
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                name="username"
                className="input"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                className="input"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <hr className="divider" />
            
            <h4>Change Password (Optional)</h4>

            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                name="currentPassword"
                className="input"
                value={formData.currentPassword}
                onChange={handleChange}
                placeholder="Required to change password"
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                className="input"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Min 6 characters"
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                name="newPasswordConfirm"
                className="input"
                value={formData.newPasswordConfirm}
                onChange={handleChange}
                placeholder="Confirm new password"
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
