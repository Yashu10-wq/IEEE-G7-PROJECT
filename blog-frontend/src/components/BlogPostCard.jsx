import React, { useState, useEffect } from 'react';
import api from '../api';

// --- NEW: Comment Icon SVG ---
const CommentIcon = () => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className="comment-icon" 
    fill="none" 
    viewBox="0 0 24 24" 
    stroke="currentColor" 
    strokeWidth="2"
  >
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" 
    />
  </svg>
);

// Helper component for default avatar icon
const DefaultAvatarIcon = () => (
  <svg className="avatar-icon-post" fill="currentColor" viewBox="0 0 16 16">
    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
    <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
  </svg>
);

// Heart Icon SVG
const HeartIcon = ({ liked }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={`like-icon ${liked ? 'liked' : ''}`} fill={liked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.5l1.318-1.182a4.5 4.5 0 116.364 6.364L12 21l-7.682-7.682a4.5 4.5 0 010-6.364z" />
  </svg>
);

// Eye Icon for Views
const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="comment-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const BlogPostCard = ({ post, setRoute, user, showActions, onDelete }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  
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
    e.stopPropagation(); // Stop click from bubbling up to card
    if (!user) {
      alert("You must be logged in to like a post.");
      return;
    }
    const originalLiked = isLiked;
    const originalCount = likeCount;
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    try {
      await api.put(`/blogs/${post._id}/like`);
    } catch (err) {
      console.error("Failed to update like:", err);
      setIsLiked(originalLiked);
      setLikeCount(originalCount);
    }
  };

  // Check if author info is populated and avatar can be shown
  const canShowAvatar = post.author && post.author.showProfilePhotoOnPosts && post.author.profilePhoto;
  const authorName = post.author ? post.author.name : 'Unknown Author';
  const hasDescription = post && post.description && post.description.trim() !== '';

  const handleReadMore = () => {
    if (user) {
      setRoute({ page: 'single-blog', blogId: post._id });
    } else {
      alert('You must be logged in to read the full post.');
    }
  };

  const handleEditClick = (e) => {
    e.stopPropagation();
    setRoute({ page: 'edit-blog', blogId: post._id });
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    // A simple, non-ideal confirmation
    if (window.confirm('Are you sure you want to delete this post?')) {
      if (onDelete) {
        onDelete(post._id);
      }
    }
  };

  return (
    <div className="blog-card" onClick={handleReadMore}>
      <h2 className="blog-title">{post.title}</h2>
      
      <div className="blog-author-container">
        {canShowAvatar ? (
          <img src={post.author.profilePhoto} alt={authorName} className="author-avatar-sm" />
        ) : (
          <DefaultAvatarIcon />
        )}
        <p className="blog-author">by {authorName}</p>
      </div>

      {hasDescription ? (
        <p className="blog-content">
          {post.description.substring(0, 150)}...
        </p>
      ) : (
        <p className="blog-content-missing">
          No description available.
        </p>
      )}

      <div className="blog-tags">
        {post.tags && post.tags.map((tag, index) => (
          <span key={index} className="tag">
            #{tag}
          </span>
        ))}
      </div>

      <div className="card-footer">
        <span className="read-more" onClick={(e) => {e.stopPropagation(); handleReadMore();}}>
          Read more →
        </span>

        <div className="card-interactions">
          <div className="interaction-item" title="Views">
            <EyeIcon />
            <span className="interaction-count">{viewCount}</span>
          </div>
          
          <div className="interaction-item" title="Comments" onClick={(e) => {e.stopPropagation(); handleReadMore();}}>
            <CommentIcon />
            <span className="interaction-count">{commentCount}</span>
          </div>
          
          <div className="interaction-item" title="Likes">
            <button onClick={handleLikeClick} className="like-button-sm">
              <HeartIcon liked={isLiked} />
            </button>
            <span className="interaction-count">{likeCount}</span>
          </div>

          {showActions && (
            <div className="card-actions">
              <button onClick={handleEditClick} className="btn btn-secondary btn-sm">Edit</button>
              <button onClick={handleDeleteClick} className="btn btn-danger btn-sm">Delete</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlogPostCard;