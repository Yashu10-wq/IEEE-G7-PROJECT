import React, { useState, useEffect, useRef, useCallback } from 'react';
import BlogPostCard from './BlogPostCard';
import api from '../api';

// --- Icons ---
const DefaultAvatarIcon = () => (
  <svg className="featured-avatar" fill="currentColor" viewBox="0 0 16 16">
    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" /><path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
  </svg>
);
const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);
const ClearIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const AllBlogs = ({ setRoute, user }) => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const debounceTimer = useRef(null);

  useEffect(() => {
    const fetchBlogs = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get('/blogs');
        setBlogs(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch blogs.");
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  // Debounced search
  const doSearch = useCallback(async (query) => {
    if (!query || query.trim() === '') {
      setSearchResults(null);
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    try {
      const res = await api.get(`/blogs/search?q=${encodeURIComponent(query.trim())}`);
      setSearchResults(res.data);
    } catch (err) {
      console.error('Search failed:', err);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => doSearch(value), 400);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchResults(null);
    setIsSearching(false);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
  };

  const handleTagClick = (tag) => {
    setSearchQuery(tag);
    doSearch(tag);
  };

  if (loading) return <p className="loading-message">Loading inspiration...</p>;
  if (error) return <p className="loading-message">{error}</p>;

  const isShowingSearch = searchResults !== null;
  const displayBlogs = isShowingSearch ? searchResults : blogs;

  // Split blogs: first one is Featured, rest are Grid (only when not searching)
  const featuredPost = !isShowingSearch && displayBlogs.length > 0 ? displayBlogs[0] : null;
  const gridPosts = !isShowingSearch && displayBlogs.length > 1 ? displayBlogs.slice(1) : (isShowingSearch ? displayBlogs : []);

  // Calculate unique tags for Sidebar
  const allTags = blogs.flatMap(b => b.tags || []);
  const uniqueTags = [...new Set(allTags)].slice(0, 10);

  // Logic for Featured Post Author
  const featuredAuthorName = featuredPost?.author ? featuredPost.author.name : 'Unknown Author';
  const canShowFeaturedAvatar = featuredPost?.author && featuredPost.author.showProfilePhotoOnPosts && featuredPost.author.profilePhoto;

  const handleFeaturedAuthorClick = (e) => {
    e.stopPropagation();
    if (featuredPost?.author?._id) {
      setRoute({ page: 'public-profile', userId: featuredPost.author._id });
    }
  };

  return (
    <div className="page-container">
      {/* Search Bar */}
      <div className="search-bar-container">
        <div className="search-bar-wrapper">
          <span className="search-bar-icon"><SearchIcon /></span>
          <input
            type="text"
            className="search-bar-input"
            placeholder="Search by title or tag..."
            value={searchQuery}
            onChange={handleSearchChange}
          />
          {searchQuery && (
            <button className="search-bar-clear" onClick={handleClearSearch}>
              <ClearIcon />
            </button>
          )}
        </div>
        {isSearching && <p className="search-status">Searching...</p>}
        {isShowingSearch && !isSearching && (
          <p className="search-status">
            {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found for "{searchQuery}"
          </p>
        )}
      </div>

      <div className="magazine-layout">
        <div className="main-content-area">

          {/* Featured Post Section (only when NOT searching) */}
          {featuredPost && (
            <div className="featured-section" onClick={() => setRoute({ page: 'single-blog', blogId: featuredPost._id })}>
              <div className="featured-card">
                <div className="featured-tag">Featured Post</div>
                <h1 className="featured-title">{featuredPost.title}</h1>
                <p className="featured-desc">
                  {featuredPost.description ? featuredPost.description.substring(0, 150) + "..." : "Read this amazing story..."}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 1 }}>
                  <div className="featured-author" onClick={handleFeaturedAuthorClick}>
                    {canShowFeaturedAvatar ? (
                      <img src={featuredPost.author.profilePhoto} alt={featuredAuthorName} className="featured-avatar" />
                    ) : (
                      <DefaultAvatarIcon />
                    )}
                    <span>By {featuredAuthorName}</span>
                  </div>
                  {user && featuredPost.author && featuredPost.author._id === user._id && (
                    <div style={{ display: 'flex', gap: '0.5rem', zIndex: 2 }}>
                      <button className="btn-action btn-edit" onClick={(e) => { e.stopPropagation(); setRoute({ page: 'edit-blog', blogId: featuredPost._id }); }}>✏️ Edit</button>
                      <button className="btn-action btn-delete" onClick={async (e) => {
                        e.stopPropagation();
                        if (!window.confirm('Are you sure you want to delete this post?')) return;
                        try {
                          await api.delete(`/blogs/${featuredPost._id}`);
                          setBlogs(prev => prev.filter(b => b._id !== featuredPost._id));
                        } catch (err) { alert('Failed to delete post.'); }
                      }}>🗑️ Delete</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Main Grid */}
          <div className="blog-grid-3">
            {gridPosts.map(blog => (
              <BlogPostCard
                key={blog._id}
                post={blog}
                setRoute={setRoute}
                user={user}
                showActions={false}
              />
            ))}
          </div>

          {displayBlogs.length === 0 && (
            <div className="sidebar-widget" style={{ textAlign: 'center', padding: '3rem' }}>
              <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>
                {isShowingSearch ? `No posts found for "${searchQuery}".` : 'No posts yet. Be the first to write one!'}
              </p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-widget">
            <div className="widget-title">✨ Community</div>
            <p style={{ fontSize: '0.9rem', lineHeight: '1.5', color: 'var(--color-text-muted)' }}>
              Join our growing community of writers and readers.
            </p>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setRoute({ page: 'create-blog' })}>
              Start Writing
            </button>
          </div>
          <div className="sidebar-widget">
            <div className="widget-title">⚡ Trending Tags</div>
            <div className="tag-cloud">
              {uniqueTags.map((tag, i) => (
                <span key={i} className="tag-chip tag-chip-clickable" onClick={() => handleTagClick(tag)}>#{tag}</span>
              ))}
              {uniqueTags.length === 0 && <span style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>No tags found.</span>}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
export default AllBlogs;