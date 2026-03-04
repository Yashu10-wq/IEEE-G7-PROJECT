import React, { useState, useEffect } from 'react';
import api from '../api';

// --- NEW: Image URLs ---
const CREATE_IMAGE_URL = 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1400&q=80'; // Laptop with code
const EDIT_IMAGE_URL = 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1400&q=80'; // Hands typing on vintage typewriter

const CreateBlog = ({ setRoute, user, editBlogId }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const isEditMode = Boolean(editBlogId);

  // Set background image based on mode
  const panelImage = isEditMode ? EDIT_IMAGE_URL : CREATE_IMAGE_URL;

  useEffect(() => {
    if (isEditMode) {
      setIsLoading(true);
      api.get(`/blogs/${editBlogId}`).then(res => {
        const blog = res.data;
        // Security check
        if (blog.author._id !== user._id) {
          alert("You are not authorized to edit this post.");
          setRoute({ page: 'my-blogs' });
          return;
        }
        setTitle(blog.title);
        setDescription(blog.description);
        setTags(blog.tags.join(', '));
      }).catch(err => {
        console.error(err);
        alert("Could not load blog data.");
      }).finally(() => {
        setIsLoading(false);
      });
    }
  }, [editBlogId, isEditMode, user._id, setRoute]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);

    const blogData = {
      title,
      description,
      tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
    };

    try {
      if (isEditMode) {
        await api.put(`/blogs/${editBlogId}`, blogData);
      } else {
        await api.post('/blogs', blogData);
      }
      setRoute({ page: 'my-blogs' });
    } catch (error) {
      alert(error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} blog.`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="create-container">
      {/* Left Panel with Background Image */}
      <div className="create-left" style={{ backgroundImage: `url(${panelImage})` }}>
        <div className="create-left-content">
          <h2>{isEditMode ? 'Edit Your Story' : 'New Story'}</h2>
          <p>
            {isEditMode 
              ? "Refine your work. Great writing is all about revision." 
              : "Share your knowledge with the world. Use clear titles and engaging content."
            }
          </p>
        </div>
      </div>
      
      {/* Right Panel with Form */}
      <div className="create-right">
        {isLoading && isEditMode ? (
          <p className="loading-message">Loading editor...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="material-group">
              <label className="material-label">Title</label>
              <input className="material-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Enter an engaging title..." required disabled={isLoading} />
            </div>
            
            <div className="material-group">
              <label className="material-label">Tags (Comma Separated)</label>
              <input className="material-input" value={tags} onChange={e => setTags(e.target.value)} placeholder="design, tech, life..." disabled={isLoading} />
            </div>
            
            <div className="material-group">
              <label className="material-label">Content</label>
              <textarea 
                className="material-input" 
                value={description} 
                onChange={e => setDescription(e.target.value)} 
                placeholder="Write your story here..." 
                required 
                disabled={isLoading} 
                style={{minHeight: '300px'}}
              />
            </div>
            
            <button type="submit" className="btn btn-accent btn-block" disabled={isLoading}>
              {isLoading ? 'Saving...' : (isEditMode ? 'Update Post' : 'Publish Now')}
            </button>
            <button 
              type="button" 
              onClick={() => setRoute({page:'my-blogs'})} 
              className="btn btn-secondary btn-block"
              style={{marginTop:'1rem'}}
              disabled={isLoading}
            >
              Cancel
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
export default CreateBlog;