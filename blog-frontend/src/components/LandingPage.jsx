import React, { useEffect, useState, useCallback } from 'react';
import api from '../api';
import BlogPostCard from './BlogPostCard';

/* ═══════════════════════════════════════════════════════
   LandingPage — Living Hero + Feature Sections + Blog Cards
   3D background is GLOBAL (in App.jsx).
   ═══════════════════════════════════════════════════════ */

// Feature items
const features = [
    {
        icon: '✍️',
        title: 'Rich Publishing',
        desc: 'Write and publish beautiful blog posts with tags, formatting, and media support.',
    },
    {
        icon: '📊',
        title: 'Analytics Dashboard',
        desc: 'Track views, likes, comments, and engagement rates across all your posts.',
    },
    {
        icon: '🔔',
        title: 'Real-time Notifications',
        desc: 'Get instant alerts when readers like, comment, or interact with your content.',
    },
    {
        icon: '🔒',
        title: 'Secure Auth',
        desc: 'Sign in with Google OAuth or email — your data stays safe and private.',
    },
    {
        icon: '🌐',
        title: 'Community Feed',
        desc: 'Discover posts from other writers, follow trending tags, and grow your audience.',
    },
    {
        icon: '👤',
        title: 'Personal Profiles',
        desc: 'Customize your bio, avatar, and manage all your posts from one dashboard.',
    },
];

const LandingPage = ({ setRoute, user }) => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const res = await api.get('/blogs');
                setBlogs(res.data.slice(0, 6));
            } catch (err) {
                console.error('Failed to fetch blogs:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchBlogs();
    }, []);

    // Parallax tilt
    const handleTilt = useCallback((e) => {
        const card = e.currentTarget;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rx = ((y - rect.height / 2) / rect.height) * -8;
        const ry = ((x - rect.width / 2) / rect.width) * 8;
        card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
    }, []);

    const resetTilt = useCallback((e) => {
        e.currentTarget.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0)';
    }, []);

    return (
        <div className="landing-content">
            {/* ── Living Hero ── */}
            <section className="hero-section">
                <h1 className="hero-title">
                    Blogs Come<br />to <span className="hero-title-accent">Life</span>.
                </h1>

                <p className="hero-desc">
                    A full-stack SaaS blogging platform where ideas float through an
                    immersive deep-space interface. Write, publish, and grow your audience
                    — all in one beautiful place.
                </p>

                <div className="hero-btns">
                    {user ? (
                        <button className="btn btn-primary" onClick={() => setRoute({ page: 'create-blog' })}>
                            + Write a Post
                        </button>
                    ) : (
                        <button className="btn btn-primary" onClick={() => setRoute({ page: 'register' })}>
                            Get Started Free
                        </button>
                    )}
                    <button className="btn btn-secondary" onClick={() => {
                        const el = document.getElementById('features');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}>
                        See What's Inside ↓
                    </button>
                </div>
            </section>

            {/* ── Features Grid ── */}
            <section id="features" className="explore-section">
                <div className="explore-header">
                    <h2>Everything You Need</h2>
                    <p>A complete blogging platform built for writers and readers.</p>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '1.5rem',
                    marginBottom: '5rem',
                }}>
                    {features.map((f, i) => (
                        <div
                            key={i}
                            className="tilt-card"
                            onMouseMove={handleTilt}
                            onMouseLeave={resetTilt}
                        >
                            <div className="glass" style={{
                                padding: '2rem',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.75rem',
                            }}>
                                <span style={{ fontSize: '2rem' }}>{f.icon}</span>
                                <h3 style={{ fontSize: '1.15rem', margin: 0 }}>{f.title}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7, margin: 0 }}>
                                    {f.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── Latest Posts ── */}
            <section id="explore" className="explore-section" style={{ paddingTop: 0 }}>
                <div className="explore-header">
                    <h2>Latest from the Community</h2>
                    <p>Fresh ideas from writers across the platform.</p>
                </div>

                {loading ? (
                    <div className="loading-message">Loading posts...</div>
                ) : blogs.length > 0 ? (
                    <div className="blog-grid-3">
                        {blogs.map((blog, i) => (
                            <div
                                key={blog._id}
                                className="tilt-card float-card"
                                style={{ animationDelay: `${i * 0.5}s` }}
                                onMouseMove={handleTilt}
                                onMouseLeave={resetTilt}
                            >
                                <BlogPostCard
                                    post={blog}
                                    setRoute={setRoute}
                                    user={user}
                                    showActions={false}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="glass" style={{ padding: '3rem', textAlign: 'center' }}>
                        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                            No posts yet. Be the first to write one!
                        </p>
                        <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => setRoute({ page: 'create-blog' })}>
                            Write First Post
                        </button>
                    </div>
                )}
            </section>

            {/* ── CTA Footer ── */}
            <section style={{
                padding: '5rem 2rem',
                textAlign: 'center',
                maxWidth: '700px',
                margin: '0 auto',
            }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Ready to Start Writing?</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '2rem', lineHeight: 1.7 }}>
                    Join our growing community of writers. Create your free account and
                    publish your first post in minutes.
                </p>
                {!user && (
                    <button className="btn btn-accent" style={{ padding: '0.8rem 2rem', fontSize: '1rem' }} onClick={() => setRoute({ page: 'register' })}>
                        Create Free Account
                    </button>
                )}
            </section>
        </div>
    );
};

export default LandingPage;
