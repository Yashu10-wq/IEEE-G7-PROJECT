import React, { useState, useEffect } from 'react';
import api from '../api';

// --- ICONS ---
const DefaultAvatarIcon = () => (
  <svg className="sb-avatar" fill="currentColor" viewBox="0 0 16 16">
    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" /><path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
  </svg>
);
// Comment list avatar (smaller)
const DefaultCommentAvatarIcon = () => (
  <svg className="sb-avatar-sm" fill="currentColor" viewBox="0 0 16 16">
    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" /><path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
  </svg>
);
const HeartIcon = ({ liked }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={`sb-like-icon ${liked ? 'liked' : ''}`} fill={liked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.5l1.318-1.182a4.5 4.5 0 116.364 6.364L12 21l-7.682-7.682a4.5 4.s0 0 010-6.364z" />
  </svg>
);
const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="sb-stat-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);
const SmallHeartIcon = ({ liked }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={`comment-like-icon ${liked ? 'liked' : ''}`} fill={liked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" width="14" height="14">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.5l1.318-1.182a4.5 4.5 0 116.364 6.364L12 21l-7.682-7.682a4.5 4.5 0 010-6.364z" />
  </svg>
);
// --- END ICONS ---


const SingleBlogPage = ({ blogId, setRoute, user }) => {
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [viewCount, setViewCount] = useState(0);

  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);

  useEffect(() => {
    // Must be logged in to view a single post
    if (!user) {
      alert("You must be logged in to read posts.");
      setRoute({ page: 'login' });
      return;
    }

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
        setViewCount(blogData.views || 0); // Set initial view count

        if (blogData.likes && user) {
          setLikeCount(blogData.likes.length);
          setIsLiked(blogData.likes.some(likeId => likeId === user._id));
        } else if (blogData.likes) {
          setLikeCount(blogData.likes.length);
        }

        // --- View Increment Logic ---
        const storageKey = `viewedBlog_${blogId}`;
        const hasViewedInSession = sessionStorage.getItem(storageKey);

        // Only increment view if user is not the author and hasn't viewed in this session
        if (!hasViewedInSession && blogData.author && blogData.author._id !== user._id) {
          try {
            sessionStorage.setItem(storageKey, 'true');
            // Optimistically update UI
            setViewCount(currentCount => currentCount + 1);
            // Fire-and-forget request to backend
            api.put(`/blogs/${blogId}/view`);
          } catch (viewErr) {
            console.error("Failed to increment view count:", viewErr);
            setViewCount(blogData.views); // Revert on fail
          }
        } else if (hasViewedInSession) {
          // If they viewed, just set the count from the DB (which might be +1 from their view)
          // But to prevent layout shift, we'll just stick with the data received
          // Or, to be safer, if *we* were the one who incremented, show our increment.
          // This logic is complex, the current way is "good enough"
        }
        // --- End View Logic ---

      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch blog post.");
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [blogId, user, setRoute]); // Rerun if user logs in/out

  const handleLikeClick = async () => {
    if (!user) return;

    // Optimistic update
    const originalLiked = isLiked;
    const originalCount = likeCount;
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);

    try {
      await api.put(`/blogs/${blogId}/like`);
    } catch (err) {
      // Revert on fail
      setIsLiked(originalLiked);
      setLikeCount(originalCount);
      alert("Failed to update like. Please try again.");
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (commentText.trim() === '') return;

    setIsCommenting(true);
    try {
      const response = await api.post(`/blogs/${blogId}/comment`, {
        text: commentText,
      });
      // Add new comment to the top of the list (response.data includes populated user)
      setComments([response.data, ...comments]);
      setCommentText('');
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add comment.");
    } finally {
      setIsCommenting(false);
    }
  };

  if (loading) return <p className="loading-message">Loading post...</p>;
  if (error) return <p className="loading-message">{error}</p>;
  if (!blog) return <p className="loading-message">Blog post not found.</p>;

  const formattedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  // --- RESTORED: This is the critical logic from your original file ---
  const canShowAvatar = blog.author && blog.author.showProfilePhotoOnPosts && blog.author.profilePhoto;

  return (
    <div className="single-blog-container">
      <div className="sb-content-card">

        {/* --- Header --- */}
        <span className="sb-back-link" onClick={() => setRoute({ page: 'all-blogs' })}>
          ← Back to All Posts
        </span>
        <h1 className="sb-title">{blog.title}</h1>

        {/* --- Author & Stats Bar --- */}
        <div className="sb-meta-bar">
          <div className="sb-author-box sb-author-clickable" onClick={() => {
            if (blog.author?._id) setRoute({ page: 'public-profile', userId: blog.author._id });
          }}>
            {canShowAvatar ? (
              <img src={blog.author.profilePhoto} alt={blog.author.name} className="sb-avatar" />
            ) : (
              <DefaultAvatarIcon />
            )}
            <div>
              <div className="sb-author-name">{blog.author ? blog.author.name : 'Unknown'}</div>
              <div className="sb-date">{formattedDate}</div>
            </div>
          </div>
          <div className="sb-stats-box">
            <div className="sb-stat-item">
              <EyeIcon /> {viewCount}
            </div>
            <div className="sb-like-button-wrapper">
              <button onClick={handleLikeClick} className="sb-like-button">
                <HeartIcon liked={isLiked} />
              </button>
              <span className="sb-like-count">{likeCount}</span>
            </div>
          </div>
        </div>

        {/* --- Content --- */}
        <div className="sb-content-body">
          {blog.description}
        </div>

        {/* --- Tags --- */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="sb-tags-area">
            <div className="tag-cloud">
              {blog.tags.map((tag, index) => (
                <span key={index} className="tag-chip">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* --- Comments Section --- */}
      <div className="sb-comments-card">
        <h2 className="sb-comments-title">Comments ({comments.length})</h2>

        {/* Comment Form */}
        <form onSubmit={handleCommentSubmit} className="sb-comment-form">
          <div className="material-group">
            <label className="material-label">Join the conversation</label>
            <textarea
              className="material-input"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write your thoughts..."
              required
              disabled={isCommenting}
            ></textarea>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-accent" style={{ padding: '0.6rem 1.2rem', borderRadius: '8px' }} disabled={isCommenting}>
              {isCommenting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>

        {/* Comments List */}
        <div className="sb-comments-list">
          {comments.length > 0 ? (
            comments.map(comment => {
              const commentLikes = comment.likes || [];
              const isCommentLiked = user && commentLikes.some(id => id === user._id || id.toString?.() === user._id);
              const commentLikeCount = commentLikes.length;

              const handleCommentLike = async (e) => {
                e.preventDefault();
                if (!user) { alert('You must be logged in to like a comment.'); return; }
                // Optimistic update
                const updatedComments = comments.map(c => {
                  if (c._id === comment._id) {
                    const alreadyLiked = (c.likes || []).some(id => id === user._id || id.toString?.() === user._id);
                    return {
                      ...c,
                      likes: alreadyLiked
                        ? (c.likes || []).filter(id => id !== user._id && id.toString?.() !== user._id)
                        : [...(c.likes || []), user._id],
                    };
                  }
                  return c;
                });
                setComments(updatedComments);
                try {
                  const res = await api.put(`/blogs/${blogId}/comment/${comment._id}/like`);
                  setComments(res.data);
                } catch (err) {
                  console.error('Failed to like comment:', err);
                  setComments(comments); // revert
                }
              };

              return (
                <div key={comment._id} className="sb-comment-item">
                  <div className="sb-comment-avatar">
                    {comment.user && comment.user.profilePhoto ? (
                      <img
                        src={comment.user.profilePhoto}
                        alt={comment.user.name}
                        className="sb-avatar-sm"
                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }}
                      />
                    ) : null}
                    <span style={{ display: comment.user?.profilePhoto ? 'none' : 'block' }}>
                      <DefaultCommentAvatarIcon />
                    </span>
                  </div>
                  <div className="sb-comment-content">
                    <span className="sb-comment-author">{comment.user ? comment.user.name : 'Unknown'}</span>
                    <span className="sb-comment-date"> • {new Date(comment.createdAt).toLocaleDateString()}</span>
                    <p className="sb-comment-text">{comment.text}</p>
                    <div className="sb-comment-actions">
                      <button className={`comment-like-btn ${isCommentLiked ? 'comment-liked' : ''}`} onClick={handleCommentLike}>
                        <SmallHeartIcon liked={isCommentLiked} />
                        <span>{commentLikeCount}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="sb-no-comments">Be the first to comment!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SingleBlogPage;