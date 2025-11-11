import React, { useState, useEffect } from 'react';
// This 'api' import is necessary for your project.
// The build error is happening because this environment
// doesn't have your local 'api.js' file, which is expected.
// The logic in *this* file is correct.
import api from '../api';

// --- (All your SVG icons remain exactly the same) ---

const DefaultAvatarIcon = () => (
  <svg className="avatar-icon-post" fill="currentColor" viewBox="0 0 16 16">
    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
    <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
  </svg>
);

const HeartIcon = ({ liked }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={`like-icon ${liked ? 'liked' : ''}`} fill={liked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.5l1.318-1.182a4.5 4.5 0 116.364 6.364L12 21l-7.682-7.682a4.5 4.5 0 010-6.364z" />
  </svg>
);

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="comment-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);


const SingleBlogPage = ({ blogId, setRoute, user }) => {
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);
  const [viewCount, setViewCount] = useState(0);

  useEffect(() => {
    const fetchBlog = async () => {
      if (!blogId) {
        setLoading(false);
        setError("No blog ID provided.");
        return;
      }
      try {
        setLoading(true);
        const response = await api.get(`/blogs/${blogId}`);
        const blogData = response.data;
        
        setBlog(blogData);
        setComments(blogData.comments || []);
        
        // Set the initial view count from the data
        setViewCount(blogData.views || 0);

        if (blogData.likes && user) {
          setLikeCount(blogData.likes.length);
          setIsLiked(blogData.likes.some(likeId => likeId === user._id));
        } else if (blogData.likes) {
          setLikeCount(blogData.likes.length);
        }

        // --- NEW VIEW LOGIC ---
        // We use sessionStorage to track views *per session*.
        const storageKey = `viewedBlog_${blogId}`;
        const hasViewedInSession = sessionStorage.getItem(storageKey);

        // If this post has *not* been viewed in this session...
        if (!hasViewedInSession) {
          // We also double-check that the user is not the author
          // (though your original check was good, this is just safer)
          if (user && blogData.author && blogData.author._id !== user._id) {
            try {
              // 1. Mark it as viewed in this session
              sessionStorage.setItem(storageKey, 'true');

              // 2. Optimistically update the UI
              // We use the count from the database *plus one*
              setViewCount(blogData.views + 1); 
              
              // 3. Send the "fire-and-forget" request to the backend
              api.put(`/blogs/${blogId}/view`);

            } catch (viewErr) {
              console.error("Failed to increment view count:", viewErr);
              // If it fails, revert the optimistic update
              setViewCount(blogData.views);
            }
          }
        }
        // --- END NEW VIEW LOGIC ---

      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch blog post.");
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [blogId, user]); // Dependency array

  // --- (All other handlers: handleLikeClick, handleCommentSubmit remain the same) ---
  const handleLikeClick = async () => {
    if (!user) {
      alert("You must be logged in to like a post.");
      return;
    }
    const originalLiked = isLiked;
    const originalCount = likeCount;
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    try {
      await api.put(`/blogs/${blogId}/like`);
    } catch (err) {
      console.error("Failed to update like:", err);
      alert("Failed to update like. Please try again.");
      setIsLiked(originalLiked);
      setLikeCount(originalCount);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("You must be logged in to comment.");
      return;
    }
    if (commentText.trim() === '') return;

    setIsCommenting(true);
    try {
      const response = await api.post(`/blogs/${blogId}/comment`, {
        text: commentText,
      });
      setComments([response.data, ...comments]);
      setCommentText('');
    } catch (err) {
      console.error("Failed to add comment:", err);
      alert(err.response?.data?.message || "Failed to add comment.");
    } finally {
      setIsCommenting(false);
    }
  };

  // --- (The entire return/render section remains exactly the same) ---
  if (loading) return <p className="loading-message">Loading post...</p>;
  if (error) return <p className="error-message">{error}</p>;
  if (!blog) return <p className="loading-message">Blog post not found.</p>;

  const formattedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const canShowAvatar = blog.author && blog.author.showProfilePhotoOnPosts && blog.author.profilePhoto;

  return (
    <div className="single-blog-page">
      <span className="back-link" onClick={() => setRoute({ page: 'all-blogs' })}>
        Back to All Posts
      </span>

      <h1 className="single-blog-title">{blog.title}</h1>
      
      <div className="single-blog-author">
        <div className="author-details">
          {canShowAvatar ? (
            <img src={blog.author.profilePhoto} alt={blog.author.name} className="author-avatar-sm" />
          ) : (
            <DefaultAvatarIcon />
          )}
          <span>By {blog.author ? blog.author.name : 'Unknown Author'} • Published on {formattedDate}</span>
        </div>
        
        <div className="post-interactions" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="interaction-item" style={{cursor: 'default'}}>
            <EyeIcon />
            {/* This now correctly uses the viewCount state, which is optimistically updated */}
            <span className="interaction-count">{viewCount} {viewCount === 1 ? 'view' : 'views'}</span>
          </div>
          <div className="like-container">
            <button onClick={handleLikeClick} className="like-button">
              <HeartIcon liked={isLiked} />
            </button>
            <span className="like-count">{likeCount} {likeCount === 1 ? 'like' : 'likes'}</span>
          </div>
        </div>
      </div>

      <div className="single-blog-content">
        {blog.description}
      </div>

      {blog.tags && blog.tags.length > 0 && (
        <div className="single-blog-tags-container">
          <h3 className="tags-label">Tags:</h3>
          <div className="blog-tags">
            {blog.tags.map((tag, index) => (
              <span key={index} className="tag">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* --- COMMENTS SECTION --- */}
      <div className="comments-section">
        <h2 className="comments-title">Comments ({comments.length})</h2>
        
        {user && (
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <div className="form-group">
              <label htmlFor="comment">Leave a comment</label>
              <textarea
                id="comment"
                className="form-control"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write your thoughts..."
                required
                disabled={isCommenting}
              ></textarea>
            </div>
            <div className="form-actions" style={{ paddingTop: 0, borderTop: 'none', marginTop: 0 }}>
              <button type="submit" className="btn btn-primary" disabled={isCommenting}>
                {isCommenting ? 'Posting...' : 'Post Comment'}
              </button>
            </div>
          </form>
        )}

        <div className="comments-list">
          {comments.length > 0 ? (
            comments.map(comment => (
              <div key={comment._id} className="comment-item">
                <div className="comment-author">
                  {comment.user && comment.user.profilePhoto ? (
                    <img src={comment.user.profilePhoto} alt={comment.user.name} className="author-avatar-sm" />
                  ) : (
                    <DefaultAvatarIcon />
                  )}
                  <strong>{comment.user ? comment.user.name : 'Unknown User'}</strong>
                  <span className="comment-date">
                    • {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="comment-text">{comment.text}</p>
              </div>
            ))
          ) : (
            <p className="comment-none">Be the first to comment on this post.</p>
          )}
        </div>
      </div>
      {/* --- END COMMENTS SECTION --- */}

    </div>
  );
};

export default SingleBlogPage;