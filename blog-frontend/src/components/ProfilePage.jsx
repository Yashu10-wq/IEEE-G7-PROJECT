import React, { useState } from 'react';
import api from '../api';
import AnalyticsDashboard from './AnalyticsDashboard'; // This is still here, but we will hide it

// --- NEW: Image Viewer Component ---
const ImageViewer = ({ src, onClose }) => {
  if (!src) return null;
  return (
    <div className="image-viewer-overlay" onClick={onClose}>
      <span className="image-viewer-close-btn">&times;</span>
      <div className="image-viewer-content" onClick={(e) => e.stopPropagation()}>
        <img src={src} alt="Profile Full View" className="image-viewer-img" />
      </div>
    </div>
  );
};

const ProfilePage = ({ user, setUser, setRoute }) => {
  // State for the form (ALL fields restored)
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || ''); // RESTORED
  const [showPhoto, setShowPhoto] = useState(user.showProfilePhotoOnPosts || false); // RESTORED
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState(user.profilePhoto || null);

  // --- NEW: State for image viewer modal ---
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('bio', bio); // RESTORED
    formData.append('showProfilePhotoOnPosts', showPhoto); // RESTORED
    if (file) {
      formData.append('profileImage', file);
    }

    try {
      const response = await api.put('/users/profile', formData);
      const updatedUser = response.data;

      // Update state and local storage
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      // Sync the preview with the server-returned URL so the navbar avatar updates too
      if (updatedUser.profilePhoto) {
        setPreview(updatedUser.profilePhoto);
      }

      alert('Profile updated successfully!');

    } catch (error) {
      console.error('Error updating profile:', error);
      alert(error.response?.data?.message || 'Failed to update profile.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="profile-dashboard">
        {/* Left Column: Profile Card (The Form) */}
        <div className="profile-card">

          {/* Avatar with Zoom */}
          <div className="profile-avatar-wrapper" onClick={() => preview && setIsImageViewerOpen(true)} title="Click to zoom">
            <img
              src={preview || `https://ui-avatars.com/api/?name=${name}&background=8b5cf6&color=fff&size=120`}
              alt="Profile"
              className="profile-img-large"
            />
            <label htmlFor="file-upload" className="profile-img-edit-btn" title="Upload new photo">
              ✎
            </label>
            <input id="file-upload" type="file" className="hidden-input" accept="image/*" onChange={handleFileChange} />
          </div>

          <form onSubmit={handleSubmit} style={{ marginTop: '2rem' }}>
            <div className="material-group">
              <label className="material-label">Name</label>
              <input className="material-input" value={name} onChange={e => setName(e.target.value)} required />
            </div>

            {/* Bio Field RESTORED */}
            <div className="material-group">
              <label className="material-label">Bio</label>
              <textarea
                className="material-input"
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="Tell us about yourself..."
                maxLength={200}
              />
            </div>

            {/* Checkbox RESTORED */}
            <div className="profile-checkbox-group">
              <input
                type="checkbox"
                id="showPhoto"
                checked={showPhoto}
                onChange={(e) => setShowPhoto(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
              />
              <label htmlFor="showPhoto">Show my profile photo on posts</label>
            </div>

            <button type="submit" className="btn btn-accent btn-block" disabled={isLoading} style={{ marginTop: '2rem' }}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Right Column: Quick Links / Mini Info */}
        <div className="profile-stats-area">
          <div className="sidebar-widget">
            <h3 className="widget-title">🚀 Quick Links</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <button className="btn btn-primary" onClick={() => setRoute({ page: 'analytics' })}>
                View Full Analytics
              </button>
              <button className="btn btn-secondary" onClick={() => setRoute({ page: 'my-blogs' })}>
                Manage My Posts
              </button>
            </div>
          </div>
          <div className="sidebar-widget">
            <h3 className="widget-title">ℹ️ Account Info</h3>
            <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', lineHeight: '1.6' }}>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>User ID:</strong> {user._id}</p>
            </div>
          </div>
        </div>
      </div>

      {/* --- Image Viewer Modal --- */}
      {isImageViewerOpen && (
        <ImageViewer
          src={preview}
          onClose={() => setIsImageViewerOpen(false)}
        />
      )}
    </>
  );
};

export default ProfilePage;