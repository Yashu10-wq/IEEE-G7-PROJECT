import React, { useState, useEffect } from 'react';
import BlogPostCard from './BlogPostCard';
import api from '../api'; // Import api client

// This page now uses the user._id to fetch the correct data
const MyBlogs = ({ setRoute, user }) => {
  const [myBlogs, setMyBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // --- UPDATED: We use user._id (the smart link) ---
    if (user && user._id) { 
      const fetchMyBlogs = async () => {
        try {
          // Call the new backend route with the author's ID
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
      setLoading(false);
    }
  }, [user]); // The effect re-runs if the user logs in or out

  // The Delete function uses the blog's ID, so it is still correct
  const deleteBlogPost = async (id) => {
    try {
      await api.delete(`/blogs/${id}`); 
      setMyBlogs(currentBlogs => currentBlogs.filter(blog => blog._id !== id));
    } catch (err) {
        alert(err.response?.data?.message || "Error deleting post.");
    }
  };

  if (loading) return <p className="loading-message">Loading your blogs...</p>;
  if (error) return <p className="error-message">Error: {error}</p>;

  return (
    <div>
      <div className="my-blogs-header">
        <h1 className="page-title">My Blog Posts</h1>
        <button
          onClick={() => setRoute({ page: 'create-blog' })}
          className="btn btn-primary"
        >
          + Add New Blog
        </button>
      </div>

      <div className="blog-grid">
        {myBlogs.length > 0 ? (
          myBlogs.map(post => (
            <BlogPostCard
              key={post._id}
              post={post}
              setRoute={setRoute}
              user={user}
              showActions={true} 
              onDelete={deleteBlogPost}
            />
          ))
        ) : (
          <p>You haven't written any blogs yet. Click "Add New Blog" to start!</p>
        )}
      </div>
    </div>
  );
};

export default MyBlogs;

