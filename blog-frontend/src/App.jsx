import React, { useState, useEffect } from 'react';
import './App.css'; // Import the ELEVATED stylesheet
import api from './api'; // Import our api client

// Import all components
import AllBlogs from './components/AllBlogs';
import MyBlogs from './components/MyBlogs';
import CreateBlog from './components/CreateBlog';
import Register from './components/Register';
import Login from './components/Login';
import SingleBlogPage from './components/SingleBlogPage';
import ProfilePage from './components/ProfilePage';
import NotificationsPage from './components/NotificationsPage'; // --- NEW ---

// --- NEW: Bell Icon SVG ---
const BellIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
  </svg>
);

// Helper component for default avatar icon
const DefaultAvatarIcon = () => (
  <svg className="avatar-icon" fill="currentColor" viewBox="0 0 16 16">
    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
    <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
  </svg>
);

function App() {
  const [route, setRoute] = useState({ page: 'all-blogs' });
  const [user, setUser] = useState(null);
  
  // --- NEW: Notification State ---
  const [unreadCount, setUnreadCount] = useState(0);

  // Function to fetch notifications
  const fetchUnreadCount = async () => {
    if (!localStorage.getItem('user')) return; // Don't fetch if no user
    try {
      const response = await api.get('/notifications');
      const unread = response.data.filter(notif => !notif.read).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error("Failed to fetch notification count:", error);
    }
  };

  useEffect(() => {
    const loggedInUser = localStorage.getItem('user');
    if (loggedInUser) {
      setUser(JSON.parse(loggedInUser));
      fetchUnreadCount(); // Fetch count on initial app load
    }
  }, []);
  
  // Re-fetch count when user logs in
  useEffect(() => {
    if (user) {
      fetchUnreadCount();
    }
  }, [user]); // Dependency on user state
  // --- END NEW ---

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setUnreadCount(0); // Clear count on logout
    setRoute({ page: 'all-blogs' });
  };
  
  const handleLogin = (userData) => {
    setUser(userData);
    fetchUnreadCount(); // Fetch count immediately on login
  };

  const renderPage = () => {
    switch (route.page) {
      case 'register':
        return <Register setRoute={setRoute} />;
      case 'login':
        return <Login setRoute={setRoute} setUser={handleLogin} />; // Use handleLogin
      case 'my-blogs':
        return user ? <MyBlogs setRoute={setRoute} user={user} /> : <Login setRoute={setRoute} setUser={handleLogin} />;
      case 'create-blog':
        return user ? <CreateBlog setRoute={setRoute} user={user} /> : <Login setRoute={setRoute} setUser={handleLogin} />;
      case 'edit-blog':
        return user ? <CreateBlog setRoute={setRoute} user={user} editBlogId={route.blogId} /> : <Login setRoute={setRoute} setUser={handleLogin} />;
      case 'single-blog':
        return <SingleBlogPage blogId={route.blogId} setRoute={setRoute} user={user} />;
      case 'profile':
        return user ? <ProfilePage user={user} setUser={setUser} setRoute={setRoute} /> : <Login setRoute={setRoute} setUser={handleLogin} />;
      
      // --- NEW ROUTE ---
      case 'notifications':
        return user ? <NotificationsPage user={user} setRoute={setRoute} onNotificationsRead={() => setUnreadCount(0)} /> : <Login setRoute={setRoute} setUser={handleLogin} />;

      default:
        return <AllBlogs setRoute={setRoute} user={user} />;
    }
  };

  const isActive = (pageName) => route.page === pageName;

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-content app-container">
          <div className="nav-logo" onClick={() => setRoute({ page: 'all-blogs' })}>Blogify</div>
          
          <div className="nav-links">
            <span className={`nav-link ${isActive('all-blogs') ? 'active' : ''}`} onClick={() => setRoute({ page: 'all-blogs' })}>All Posts</span>
            {user && (
              <>
                <span className={`nav-link ${isActive('my-blogs') ? 'active' : ''}`} onClick={() => setRoute({ page: 'my-blogs' })}>My Posts</span>
                <span className={`nav-link ${isActive('create-blog') || isActive('edit-blog') ? 'active' : ''}`} onClick={() => setRoute({ page: 'create-blog' })}>Create Post</span>
              </>
            )}
          </div>

          <div className="nav-auth">
            {user ? (
              <>
                <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
                
                {/* --- NEW: Notification Bell --- */}
                <button 
                  className="btn-icon notification-bell" 
                  onClick={() => setRoute({ page: 'notifications' })}
                  title="Notifications"
                >
                  <BellIcon />
                  {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                  )}
                </button>
                {/* --- END NEW --- */}

                <div className="profile-nav-avatar" onClick={() => setRoute({ page: 'profile' })}>
                  {user.profilePhoto ? (
                    <img src={user.profilePhoto} alt="Profile" className="avatar-image-sm" />
                  ) : (
                    <DefaultAvatarIcon />
                  )}
                </div>
              </>
            ) : (
              <>
                <span className={`nav-link ${isActive('login') ? 'active' : ''}`} onClick={() => setRoute({ page: 'login' })}>Login</span>
                <button onClick={() => setRoute({ page: 'register' })} className="btn btn-primary">
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="app-container">
        <div className="main-content">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default App;

