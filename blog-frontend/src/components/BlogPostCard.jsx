import React, { useState, useEffect } from 'react';
import api from '../api';

// --- ICONS ---
const DefaultAvatarIcon = () => (
  <svg className="card-avatar-sm" fill="currentColor" viewBox="0 0 16 16">
    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" /><path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
  </svg>
);
const HeartIcon = ({ liked }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={`card-icon ${liked ? 'liked' : ''}`} fill={liked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.5l1.318-1.182a4.5 4.5 0 116.364 6.364L12 21l-7.682-7.682a4.5 4.5 0 010-6.364z" />
  </svg>
);
const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="card-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);
const CommentIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="card-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </svg>
);
// --- END ICONS ---

const BlogPostCard = ({ post, setRoute, user, showActions, onDelete }) => {
  // --- RESTORED: All state logic from your original file ---
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  // These are derived, no state needed
  const commentCount = post.comments ? post.comments.length : 0;
  const viewCount = post.views || 0;

  useEffect(() => {
    if (post.likes && user) {
      setLikeCount(post.likes.length);
      setIsLiked(post.likes.some(likeId => likeId === user._id));
    } else if (post.likes) {
      setLikeCount(post.likes.length);
    }
  }, [post.likes, user]);

  const handleLikeClick = async (e) => {
    e.stopPropagation(); // Stop click from bubbling to card
    if (!user) {
      alert("You must be logged in to like a post.");
      return;
    }
    const originalLiked = isLiked;
    const originalCount = likeCount;
    // Optimistic update
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    try {
      await api.put(`/blogs/${post._id}/like`);
    } catch (err) {
      // Revert on fail
      console.error("Failed to update like:", err);
      setIsLiked(originalLiked);
      setLikeCount(originalCount);
    }
  };
  // --- END RESTORED LOGIC ---

  const handleReadMore = () => {
    setRoute({ page: 'single-blog', blogId: post._id });
  };

  const handleEditClick = (e) => {
    e.stopPropagation();
    setRoute({ page: 'edit-blog', blogId: post._id });
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this post?')) {
      if (onDelete) {
        onDelete(post._id);
      }
    }
  };

  const metaCategory = (post.tags && post.tags[0]) || 'Article';
  const authorName = post.author ? post.author.name : 'Unknown Author';

  // --- RESTORED: "Show Photo" logic ---
  const canShowAvatar = post.author && post.author.showProfilePhotoOnPosts && post.author.profilePhoto;

  return (
    <div className="clean-card" onClick={handleReadMore}>
      <div className="card-meta">{metaCategory}</div>
      <h3 className="card-title">{post.title}</h3>
      <p className="card-excerpt">
        {post.description ? post.description.substring(0, 100) + "..." : "No description available."}
      </p>

      <div className="card-footer-new">
        {/* --- Left Side: Varies based on page --- */}
        <div className="card-footer-left">
          {showActions ? (
            // On "My Blogs", show Edit/Delete
            <div className="card-actions">
              <button onClick={handleEditClick} className="btn-action btn-edit">Edit</button>
              <button onClick={handleDeleteClick} className="btn-action btn-delete">Delete</button>
            </div>
          ) : (
            // On "All Blogs", show Author (clickable to public profile)
            <div className="card-author card-author-clickable" onClick={(e) => {
              e.stopPropagation();
              if (post.author?._id) setRoute({ page: 'public-profile', userId: post.author._id });
            }}>
              {canShowAvatar ? (
                <img src={post.author.profilePhoto} alt={authorName} className="card-avatar-sm" />
              ) : (
                <DefaultAvatarIcon />
              )}
              <span>{authorName}</span>
            </div>
          )}
        </div>

        {/* --- Right Side: Always show stats (RESTORED) --- */}
        <div className="card-interactions">
          <div className="interaction-item" title="Views">
            <EyeIcon />
            <span>{viewCount}</span>
          </div>
          <div className="interaction-item" title="Comments" onClick={handleReadMore}>
            <CommentIcon />
            <span>{commentCount}</span>
          </div>
          <div className="interaction-item" title="Likes">
            <button onClick={handleLikeClick} className="like-button-sm">
              <HeartIcon liked={isLiked} />
            </button>
            <span>{likeCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogPostCard;