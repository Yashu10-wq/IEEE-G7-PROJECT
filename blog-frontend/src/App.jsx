import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import './App.css';
import api from './api';

// Components
import LandingPage from './components/LandingPage';
import AllBlogs from './components/AllBlogs';
import MyBlogs from './components/MyBlogs';
import CreateBlog from './components/CreateBlog';
import Register from './components/Register';
import Login from './components/Login';
import SingleBlogPage from './components/SingleBlogPage';
import ProfilePage from './components/ProfilePage';
import PublicProfilePage from './components/PublicProfilePage';
import NotificationsPage from './components/NotificationsPage';
import AnalyticsDashboard from './components/AnalyticsDashboard';

// Icons
const BellIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
  </svg>
);
const DefaultAvatarIcon = () => (
  <svg width="22" height="22" fill="currentColor" viewBox="0 0 16 16"><path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" /><path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" /></svg>
);

/* ═══════════════════════════════════════════════════════
   PERSISTENT NEURAL CONSTELLATION (Global Component)
   Renders ONCE at Z-10, never re-mounts during navigation
   ═══════════════════════════════════════════════════════ */
const NeuralConstellation = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    let raf;
    const container = containerRef.current;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020617, 0.0018);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 90;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Particles
    const COUNT = 500;
    const RANGE = 280;
    const LINE_DIST = 38;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(COUNT * 3);
    const vels = [];

    for (let i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * RANGE;
      pos[i * 3 + 1] = (Math.random() - 0.5) * RANGE;
      pos[i * 3 + 2] = (Math.random() - 0.5) * RANGE;
      vels.push({
        x: (Math.random() - 0.5) * 0.05,
        y: (Math.random() - 0.5) * 0.05,
        z: (Math.random() - 0.5) * 0.05,
      });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const mat = new THREE.PointsMaterial({
      color: 0x6366f1, size: 1.1, transparent: true, opacity: 0.65, sizeAttenuation: true,
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // Lines
    const MAX_LINES = 1800;
    const lineGeo = new THREE.BufferGeometry();
    const lp = new Float32Array(MAX_LINES * 6);
    const lc = new Float32Array(MAX_LINES * 6);
    lineGeo.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    lineGeo.setAttribute('color', new THREE.BufferAttribute(lc, 3));

    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending,
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);

    // Pulse effect: vary particle opacity
    let pulseTime = 0;

    // Mouse tracking
    let mx = 0, my = 0;
    const onMove = (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    document.addEventListener('mousemove', onMove);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    const animate = () => {
      raf = requestAnimationFrame(animate);
      pulseTime += 0.008;

      const p = geo.attributes.position.array;
      const half = RANGE / 2;

      for (let i = 0; i < COUNT; i++) {
        p[i * 3] += vels[i].x;
        p[i * 3 + 1] += vels[i].y;
        p[i * 3 + 2] += vels[i].z;
        if (p[i * 3] > half) p[i * 3] = -half;
        if (p[i * 3] < -half) p[i * 3] = half;
        if (p[i * 3 + 1] > half) p[i * 3 + 1] = -half;
        if (p[i * 3 + 1] < -half) p[i * 3 + 1] = half;
        if (p[i * 3 + 2] > half) p[i * 3 + 2] = -half;
        if (p[i * 3 + 2] < -half) p[i * 3 + 2] = half;
      }
      geo.attributes.position.needsUpdate = true;

      // Pulse opacity
      mat.opacity = 0.55 + Math.sin(pulseTime) * 0.15;

      // Lines
      let li = 0;
      const la = lineGeo.attributes.position.array;
      const ca = lineGeo.attributes.color.array;

      for (let i = 0; i < COUNT && li < MAX_LINES; i += 2) {
        for (let j = i + 1; j < COUNT && li < MAX_LINES; j += 3) {
          const dx = p[i * 3] - p[j * 3];
          const dy = p[i * 3 + 1] - p[j * 3 + 1];
          const dz = p[i * 3 + 2] - p[j * 3 + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < LINE_DIST) {
            const a = 1 - dist / LINE_DIST;
            const b = li * 6;
            la[b] = p[i * 3]; la[b + 1] = p[i * 3 + 1]; la[b + 2] = p[i * 3 + 2];
            la[b + 3] = p[j * 3]; la[b + 4] = p[j * 3 + 1]; la[b + 5] = p[j * 3 + 2];
            ca[b] = 0.39 * a; ca[b + 1] = 0.4 * a; ca[b + 2] = 0.95 * a;
            ca[b + 3] = 0.39 * a; ca[b + 4] = 0.4 * a; ca[b + 5] = 0.95 * a;
            li++;
          }
        }
      }
      for (let k = li * 6; k < MAX_LINES * 6; k++) { la[k] = 0; ca[k] = 0; }
      lineGeo.attributes.position.needsUpdate = true;
      lineGeo.attributes.color.needsUpdate = true;
      lineGeo.setDrawRange(0, li * 2);

      points.rotation.y += 0.0002;
      points.rotation.x += 0.00008;
      lines.rotation.y = points.rotation.y;
      lines.rotation.x = points.rotation.x;

      camera.position.x += (mx * 6 - camera.position.x) * 0.015;
      camera.position.y += (-my * 6 - camera.position.y) * 0.015;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      try { container.removeChild(renderer.domElement); } catch (e) { }
      geo.dispose(); mat.dispose(); lineGeo.dispose(); lineMat.dispose(); renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} className="z-constellation" />;
};

/* ═══════════════════════════════════════════════════════
   APP — Root Component
   Z-Space: Constellation→Z10, Content→Z20, Modals→Z50
   ═══════════════════════════════════════════════════════ */
function App() {
  const [route, setRoute] = useState({ page: 'landing' });
  const [user, setUser] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [navHidden, setNavHidden] = useState(false);
  const [navSolid, setNavSolid] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lastY = useRef(0);

  // Always dark
  useEffect(() => { document.documentElement.setAttribute('data-theme', 'dark'); }, []);

  // Scroll-direction navbar + opacity change
  useEffect(() => {
    const handle = () => {
      const y = window.scrollY;
      setNavHidden(y > lastY.current && y > 80);
      setNavSolid(y > 40);
      lastY.current = y;
    };
    window.addEventListener('scroll', handle, { passive: true });
    return () => window.removeEventListener('scroll', handle);
  }, []);

  // Scroll to top on route change + close mobile menu
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setMobileMenuOpen(false); }, [route]);

  const fetchUnreadCount = async () => {
    if (!localStorage.getItem('user')) return;
    try {
      const r = await api.get('/notifications');
      setUnreadCount(r.data.filter(n => !n.read).length);
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) { setUser(JSON.parse(u)); fetchUnreadCount(); }
  }, []);

  useEffect(() => { if (user) fetchUnreadCount(); }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setUnreadCount(0);
    setRoute({ page: 'landing' });
  };

  const handleLogin = (ud) => { setUser(ud); fetchUnreadCount(); };

  const renderPage = () => {
    switch (route.page) {
      case 'register': return <Register setRoute={setRoute} />;
      case 'login': return <Login setRoute={setRoute} setUser={handleLogin} />;
      case 'my-blogs': return user ? <MyBlogs setRoute={setRoute} user={user} /> : <Login setRoute={setRoute} setUser={handleLogin} />;
      case 'create-blog': return user ? <CreateBlog setRoute={setRoute} user={user} /> : <Login setRoute={setRoute} setUser={handleLogin} />;
      case 'edit-blog': return user ? <CreateBlog setRoute={setRoute} user={user} editBlogId={route.blogId} /> : <Login setRoute={setRoute} setUser={handleLogin} />;
      case 'single-blog': return <SingleBlogPage blogId={route.blogId} setRoute={setRoute} user={user} />;
      case 'profile': return user ? <ProfilePage user={user} setUser={setUser} setRoute={setRoute} /> : <Login setRoute={setRoute} setUser={handleLogin} />;
      case 'public-profile': return <PublicProfilePage userId={route.userId} setRoute={setRoute} user={user} />;
      case 'notifications': return user ? <NotificationsPage user={user} setRoute={setRoute} onNotificationsRead={() => setUnreadCount(0)} /> : <Login setRoute={setRoute} setUser={handleLogin} />;
      case 'analytics': return user ? <AnalyticsDashboard user={user} /> : <Login setRoute={setRoute} setUser={handleLogin} />;
      case 'all-blogs': return <AllBlogs setRoute={setRoute} user={user} />;
      case 'landing':
      default: return <LandingPage setRoute={setRoute} user={user} />;
    }
  };

  return (
    <>
      {/* Z-10: Persistent Neural Constellation — never remounts */}
      <NeuralConstellation />

      <div className="app">
        {/* Z-100: Floating Glass Navbar */}
        <nav className={`navbar${navHidden ? ' navbar-hidden' : ''}${navSolid ? ' navbar-solid' : ''}`}>
          <div className="nav-content">
            <div className="nav-logo" onClick={() => setRoute({ page: 'landing' })}>Blogify.</div>
            <div className="nav-links">
              <span className={`nav-item ${route.page === 'landing' ? 'active' : ''}`} onClick={() => setRoute({ page: 'landing' })}>Home</span>
              <span className={`nav-item ${route.page === 'all-blogs' ? 'active' : ''}`} onClick={() => setRoute({ page: 'all-blogs' })}>Posts</span>
              {user && <span className={`nav-item ${route.page === 'analytics' ? 'active' : ''}`} onClick={() => setRoute({ page: 'analytics' })}>Analytics</span>}
              {user && <span className={`nav-item ${route.page === 'my-blogs' ? 'active' : ''}`} onClick={() => setRoute({ page: 'my-blogs' })}>My Posts</span>}
            </div>
            <div className="nav-icons">
              {user ? (
                <>
                  <button className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.4rem 1rem' }} onClick={() => setRoute({ page: 'create-blog' })}>+ Create</button>
                  <button className="icon-btn" onClick={() => setRoute({ page: 'notifications' })}>
                    <BellIcon />
                    {unreadCount > 0 && <span className="badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                  </button>
                  <div onClick={() => setRoute({ page: 'profile' })} style={{ width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden', cursor: 'pointer', border: '2px solid var(--glass-border)' }}>
                    {user.profilePhoto ? <img src={user.profilePhoto} alt="Me" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <DefaultAvatarIcon />}
                  </div>
                  <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.35rem 0.8rem', fontSize: '0.8rem' }}>Logout</button>
                </>
              ) : (
                <>
                  <span className="nav-item" onClick={() => setRoute({ page: 'login' })}>Log In</span>
                  <button className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.4rem 1rem' }} onClick={() => setRoute({ page: 'register' })}>Sign Up</button>
                </>
              )}
            </div>
            {/* Hamburger toggle for mobile */}
            <button className="mobile-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </nav>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="mobile-menu">
            <div className="mobile-menu-links">
              <span className={`nav-item ${route.page === 'landing' ? 'active' : ''}`} onClick={() => setRoute({ page: 'landing' })}>Home</span>
              <span className={`nav-item ${route.page === 'all-blogs' ? 'active' : ''}`} onClick={() => setRoute({ page: 'all-blogs' })}>Posts</span>
              {user && <span className={`nav-item ${route.page === 'analytics' ? 'active' : ''}`} onClick={() => setRoute({ page: 'analytics' })}>Analytics</span>}
              {user && <span className={`nav-item ${route.page === 'my-blogs' ? 'active' : ''}`} onClick={() => setRoute({ page: 'my-blogs' })}>My Posts</span>}
            </div>
            <div className="mobile-menu-actions">
              {user ? (
                <>
                  <button className="btn btn-primary btn-block" onClick={() => setRoute({ page: 'create-blog' })}>+ Create Post</button>
                  <button className="btn btn-secondary btn-block" onClick={() => setRoute({ page: 'notifications' })}>
                    🔔 Notifications {unreadCount > 0 && `(${unreadCount})`}
                  </button>
                  <button className="btn btn-secondary btn-block" onClick={() => setRoute({ page: 'profile' })}>👤 My Profile</button>
                  <button className="btn btn-secondary btn-block" onClick={handleLogout}>Logout</button>
                </>
              ) : (
                <>
                  <button className="btn btn-primary btn-block" onClick={() => setRoute({ page: 'register' })}>Sign Up</button>
                  <button className="btn btn-secondary btn-block" onClick={() => setRoute({ page: 'login' })}>Log In</button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Z-20: Main Content */}
        <main className="z-content">{renderPage()}</main>
      </div>
    </>
  );
}

export default App;