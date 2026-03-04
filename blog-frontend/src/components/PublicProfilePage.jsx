import React, { useState, useEffect } from 'react';
import BlogPostCard from './BlogPostCard';
import api from '../api';

const DefaultAvatarIconLarge = () => (
    <svg className="public-profile-avatar-img" fill="currentColor" viewBox="0 0 16 16">
        <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
        <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
    </svg>
);

const PublicProfilePage = ({ userId, setRoute, user }) => {
    const [profile, setProfile] = useState(null);
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const [profileRes, blogsRes] = await Promise.all([
                    api.get(`/users/public/${userId}`),
                    api.get(`/blogs/author/${userId}`),
                ]);
                setProfile(profileRes.data);
                setBlogs(blogsRes.data);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load profile.');
            } finally {
                setLoading(false);
            }
        };
        if (userId) fetchData();
    }, [userId]);

    if (loading) return <p className="loading-message">Loading profile...</p>;
    if (error) return <p className="loading-message">{error}</p>;
    if (!profile) return <p className="loading-message">User not found.</p>;

    const memberSince = new Date(profile.createdAt).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
    });

    const totalLikes = blogs.reduce((sum, b) => sum + (b.likes ? b.likes.length : 0), 0);
    const totalComments = blogs.reduce((sum, b) => sum + (b.comments ? b.comments.length : 0), 0);

    return (
        <div className="page-container">
            <div className="public-profile-layout">
                {/* Profile Card */}
                <div className="public-profile-card">
                    <div className="public-profile-avatar-wrapper">
                        {profile.profilePhoto ? (
                            <img src={profile.profilePhoto} alt={profile.name} className="public-profile-avatar-img" />
                        ) : (
                            <DefaultAvatarIconLarge />
                        )}
                    </div>
                    <h1 className="public-profile-name">{profile.name}</h1>
                    {profile.bio && (
                        <p className="public-profile-bio">{profile.bio}</p>
                    )}
                    <div className="public-profile-meta">
                        <span className="public-profile-meta-item">📅 Member since {memberSince}</span>
                    </div>

                    {/* Stats Grid */}
                    <div className="public-profile-stats">
                        <div className="public-profile-stat-item">
                            <span className="public-profile-stat-number">{profile.blogCount}</span>
                            <span className="public-profile-stat-label">Posts</span>
                        </div>
                        <div className="public-profile-stat-item">
                            <span className="public-profile-stat-number">{totalLikes}</span>
                            <span className="public-profile-stat-label">Likes</span>
                        </div>
                        <div className="public-profile-stat-item">
                            <span className="public-profile-stat-number">{totalComments}</span>
                            <span className="public-profile-stat-label">Comments</span>
                        </div>
                    </div>
                </div>

                {/* Blog Posts by this user */}
                <div className="public-profile-posts">
                    <h2 className="public-profile-section-title">Posts by {profile.name}</h2>
                    {blogs.length > 0 ? (
                        <div className="blog-grid-3">
                            {blogs.map(blog => (
                                <BlogPostCard
                                    key={blog._id}
                                    post={blog}
                                    setRoute={setRoute}
                                    user={user}
                                    showActions={false}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="sidebar-widget" style={{ textAlign: 'center', padding: '3rem' }}>
                            <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>This user hasn't published any posts yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PublicProfilePage;
