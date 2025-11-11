import React, { useState, useEffect } from 'react';
import BlogPostCard from './BlogPostCard';
import api from '../api';

const AllBlogs = ({ setRoute, user }) => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBlogs = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get('/blogs');
        setBlogs(response.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Failed to fetch blogs.");
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  if (loading) return <p className="loading-message">Loading posts...</p>;
  if (error) return <p className="error-message">Error: {error}</p>;

  return (
    <div>
       <h1 className="page-title">All Blog Posts</h1>
       <div className="blog-grid">
        {blogs.length > 0 ? (
          blogs.map(blog => (
            <BlogPostCard
              key={blog._id}
              post={blog}
              setRoute={setRoute}
              user={user}
              // showActions is omitted (defaults to false)
            />
          ))
        ) : (
           <p style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem 0', color: 'var(--color-text-muted)' }}>
             No posts have been published yet.
           </p>
        )}
      </div>
    </div>
  );
};

export default AllBlogs;

