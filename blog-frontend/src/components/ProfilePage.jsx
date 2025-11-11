import React, { useState } from 'react';
import api from '../api';
import AnalyticsDashboard from './AnalyticsDashboard'; // <-- NEW IMPORT

// Get user, setUser, and setRoute from App.jsx as props
const ProfilePage = ({ user, setUser, setRoute }) => {
  // State for the form
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || '');
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState(user.profilePhoto || null);
  const [showPhoto, setShowPhoto] = useState(user.showProfilePhotoOnPosts || false);
  
  // State for image viewer modal
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);

  // --- (All functions: handleFileChange, handleSubmit, DefaultAvatar, ImageViewer remain exactly the same) ---
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || isLoading) return;
    setIsLoading(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('bio', bio);
    formData.append('showProfilePhotoOnPosts', showPhoto);
    if (file) {
      formData.append('profileImage', file);
    }

    try {
      const response = await api.put('/users/profile', formData);
      const updatedUser = response.data;
      
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      alert('Profile updated successfully!');
      setRoute({ page: 'all-blogs' });

    } catch (error) {
      console.error('Error updating profile:', error);
      alert(error.response?.data?.message || 'Failed to update profile.');
    } finally {
      setIsLoading(false);
    }
  };

  const DefaultAvatar = () => (
    <svg className="avatar-svg" fill="currentColor" viewBox="0 0 16 16">
      <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
      <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
    </svg>
  );

  const ImageViewer = ({ src, onClose, isOpen }) => {
    if (!isOpen || !src) return null;
    return (
      <div className="image-viewer-overlay" onClick={onClose}>
        <div className="image-viewer-content" onClick={(e) => e.stopPropagation()}>
          <img src={src} alt="Profile Full View" className="image-viewer-img" />
          <button className="image-viewer-close-btn btn btn-secondary" onClick={onClose}>
            &times; Close
          </button>
        </div>
      </div>
    );
  };
  // --- (End of existing functions) ---


  return (
    <> {/* Use a fragment to wrap both sections */}
      <div className="form-container" style={{maxWidth: '620px', margin: '4rem auto 0 auto'}}>
        <h1 className="page-title" style={{textAlign: 'center', marginBottom: '2rem'}}>
          Edit Your Profile
        </h1>

        <form onSubmit={handleSubmit} className="blog-form">
          
          <div className="form-group profile-photo-group">
            <label>Profile Photo</label>
            <div className="avatar-preview" onClick={() => preview && setIsImageViewerOpen(true)}>
              {preview ? (
                <img src={preview} alt="Profile Preview" className="avatar-image" />
              ) : (
                <DefaultAvatar />
              )}
            </div>
            <label htmlFor="file-upload" className="custom-file-upload btn btn-secondary">
              {file ? file.name : 'Choose New Photo'}
            </label>
            <input 
              id="file-upload" 
              type="file" 
              accept="image/png, image/jpeg, image/jpg"
              onChange={handleFileChange} 
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="bio">Bio (Max 200 Characters)</label>
            <textarea
              id="bio"
              className="form-control"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={200}
              disabled={isLoading}
              placeholder="Tell us a little about yourself..."
              style={{minHeight: '100px'}}
            ></textarea>
          </div>

          <div className="form-group" style={{flexDirection: 'row', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--color-bg)', borderRadius: 'var(--radius-md)'}}>
            <input
              type="checkbox"
              id="showPhoto"
              className="form-control-checkbox"
              checked={showPhoto}
              onChange={(e) => setShowPhoto(e.target.checked)}
              disabled={isLoading}
            />
            <label htmlFor="showPhoto" style={{fontWeight: '500', fontSize: '0.95rem', margin: 0}}>
              Show my profile photo on my blog posts
            </label>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => setRoute({ page: 'all-blogs' })} 
              className="btn btn-secondary" 
              disabled={isLoading}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        <ImageViewer 
          src={preview} 
          onClose={() => setIsImageViewerOpen(false)}
          isOpen={isImageViewerOpen} 
        />
      </div>

      {/* --- NEW: RENDER THE ANALYTICS DASHBOARD --- */}
      <div className="analytics-container">
        <h1 className="page-title">Your Analytics</h1>
        <AnalyticsDashboard user={user} />
      </div>
      {/* --- END NEW --- */}

    </>
  );
};

export default ProfilePage;