import React, { useState, useEffect } from 'react';
import api from '../api';

const CreateBlog = ({ setRoute, user, editBlogId }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const isEditMode = Boolean(editBlogId);

  useEffect(() => {
    if (isEditMode) {
      const fetchBlogData = async () => {
        setIsLoading(true);
        setFetchError(null);
        try {
          const response = await api.get(`/blogs/${editBlogId}`);
          const blogData = response.data;
          // Security check: We can add this now
          if (blogData.author._id !== user._id) {
             setFetchError("You are not authorized to edit this post.");
             return;
          }
          setTitle(blogData.title);
          setDescription(blogData.description);
          setTags(blogData.tags.join(', '));
        } catch (err) {
            console.error("Failed to fetch blog for editing:", err);
            setFetchError("Could not load blog data. Please try again.");
        } finally {
          setIsLoading(false);
        }
      };
      fetchBlogData();
    }
  }, [editBlogId, isEditMode, user._id]); // Add user._id as dependency

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || isLoading) return;

    setIsLoading(true);

    // --- UPDATED: No 'author' field ---
    // The backend gets the author from the user's token (req.user.id)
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
      console.error('Error submitting blog:', error);
      const message = error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} blog.`;
      alert(message);
      setIsLoading(false);
    }
  };

  if (isLoading && isEditMode) {
      return <p className="loading-message">Loading blog data for editing...</p>
  }
   if (fetchError) {
      return <p className="error-message">{fetchError}</p>
  }

  return (
    <div className="form-container" style={{maxWidth: '620px'}}>
      <h1 className="page-title" style={{textAlign: 'center', marginBottom: '2rem'}}>
        {isEditMode ? 'Edit Your Post' : 'Create a New Post'}
      </h1>
      <form onSubmit={handleSubmit} className="blog-form">
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input type="text" id="title" className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} required disabled={isLoading} />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description (Content)</label>
          <textarea id="description" className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} required disabled={isLoading}></textarea>
        </div>
        <div className="form-group">
          <label htmlFor="tags">Tags (comma separated)</label>
          <input type="text" id="tags" className="form-control" value={tags} onChange={(e) => setTags(e.target.value)} disabled={isLoading} />
        </div>
        <div className="form-actions">
          <button type="button" onClick={() => setRoute({ page: 'my-blogs' })} className="btn btn-secondary" disabled={isLoading}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? 'Saving...' : (isEditMode ? 'Update Post' : 'Publish Post')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBlog;

