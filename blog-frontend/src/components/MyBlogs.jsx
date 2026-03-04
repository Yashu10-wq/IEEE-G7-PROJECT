import React, { useState, useEffect } from 'react';
import BlogPostCard from './BlogPostCard';
import api from '../api';

// --- Icon ---
const DefaultAvatarIcon = () => (
  <svg className="featured-avatar" fill="currentColor" viewBox="0 0 16 16">
    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" /><path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
  </svg>
);

const MyBlogs = ({ setRoute, user }) => {
  const [myBlogs, setMyBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user && user._id) {
      const fetchMyBlogs = async () => {
        try {
          const response = await api.get(`/blogs/author/${user._id}`);
          setMyBlogs(response.data);
        } catch (err) {
          setError(err.response?.data?.message || err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchMyBlogs();
    } else {
      setLoading(false); // No user
    }
  }, [user]);

  // The Delete function to pass to the card
  const deleteBlogPost = async (id) => {
    try {
      await api.delete(`/blogs/${id}`);
      setMyBlogs(currentBlogs => currentBlogs.filter(blog => blog._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Error deleting post.");
    }
  };

  if (loading) return <p className="loading-message">Loading your posts...</p>;
  if (error) return <p className="loading-message">{error}</p>;

  // Layout logic
  const featuredPost = myBlogs.length > 0 ? myBlogs[0] : null;
  const gridPosts = myBlogs.length > 1 ? myBlogs.slice(1) : [];

  // Logic for Featured Post Author
  const featuredAuthorName = featuredPost?.author ? featuredPost.author.name : 'Unknown Author';
  const canShowFeaturedAvatar = featuredPost?.author && featuredPost.author.showProfilePhotoOnPosts && featuredPost.author.profilePhoto;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Posts</h1>
        <button className="btn btn-primary" onClick={() => setRoute({ page: 'create-blog' })}>
          + Create New
        </button>
      </div>

      <div className="magazine-layout">
        <div className="main-content-area">

          {/* Featured Post Section (Custom Card) */}
          {featuredPost && (
            <div className="featured-section" onClick={() => setRoute({ page: 'single-blog', blogId: featuredPost._id })}>
              <div className="featured-card">
                <div className="featured-tag">My Latest Post</div>
                <h1 className="featured-title">{featuredPost.title}</h1>
                <p className="featured-desc">
                  {featuredPost.description ? featuredPost.description.substring(0, 150) + "..." : "Read this amazing story..."}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 1 }}>
                  <div className="featured-author">
                    {canShowFeaturedAvatar ? (
                      <img src={featuredPost.author.profilePhoto} alt={featuredAuthorName} className="featured-avatar" />
                    ) : (
                      <DefaultAvatarIcon />
                    )}
                    <span>By {featuredAuthorName}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', zIndex: 2 }}>
                    <button className="btn-action btn-edit" onClick={(e) => { e.stopPropagation(); setRoute({ page: 'edit-blog', blogId: featuredPost._id }); }}>✏️ Edit</button>
                    <button className="btn-action btn-delete" onClick={(e) => { e.stopPropagation(); if (window.confirm('Are you sure you want to delete this post?')) deleteBlogPost(featuredPost._id); }}>🗑️ Delete</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Main Grid - Uses BlogPostCard */}
          <div className="blog-grid-3">
            {gridPosts.map(blog => (
              <BlogPostCard
                key={blog._id}
                post={blog}
                setRoute={setRoute}
                user={user}
                showActions={true} // MyBlogs page *does* show Edit/Delete
                onDelete={deleteBlogPost} // Pass the delete handler
              />
            ))}
          </div>

          {myBlogs.length === 0 && (
            <div className="sidebar-widget" style={{ textAlign: 'center', padding: '3rem', gridColumn: '1 / -1' }}>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '1.1rem', margin: 0 }}>You haven't written any blogs yet.</p>
              <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => setRoute({ page: 'create-blog' })}>
                Write Your First Post
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-widget">
            <div className="widget-title">🚀 Quick Stats</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '1.1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Total Posts</span>
                <span style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>{myBlogs.length}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Total Views</span>
                <span style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>
                  {myBlogs.reduce((acc, post) => acc + (post.views || 0), 0)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Total Likes</span>
                <span style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>
                  {myBlogs.reduce((acc, post) => acc + (post.likes?.length || 0), 0)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default MyBlogs;