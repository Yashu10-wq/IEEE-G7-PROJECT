import React, { useEffect, useState } from 'react';
import api from '../api';

// Helper component for default avatar icon
const DefaultAvatarIcon = () => (
  <svg className="avatar-icon-post" fill="currentColor" viewBox="0 0 16 16">
    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
    <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
  </svg>
);

const NotificationsPage = ({ user, setRoute, onNotificationsRead }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAndMarkRead = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        // 1. Fetch all notifications
        const response = await api.get('/notifications');
        setNotifications(response.data);

        // 2. Tell the backend to mark them all as read
        await api.put('/notifications/read');
        
        // 3. Tell the main App component that the count is now 0
        if (onNotificationsRead) {
          onNotificationsRead();
        }

      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch notifications.");
      } finally {
        setLoading(false);
      }
    };
    fetchAndMarkRead();
  }, [user, onNotificationsRead]);

  const getNotificationText = (notification) => {
    if (notification.type === 'like') {
      return <span>liked your post:</span>;
    }
    if (notification.type === 'comment') {
      return <span>commented on your post:</span>;
    }
    return <span>interacted with your post:</span>;
  };
  
  const handleNotificationClick = (notification) => {
    // Navigate to the single blog post when a notification is clicked
    setRoute({ page: 'single-blog', blogId: notification.post._id });
  };

  if (loading) return <p className="loading-message">Loading notifications...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="notifications-container">
      <h1 className="page-title">Notifications</h1>
      <div className="notifications-list">
        {notifications.length > 0 ? (
          notifications.map(notif => (
            <div 
              key={notif._id} 
              // 'read' class is now always true since we mark on load
              className="notification-item read" 
              onClick={() => handleNotificationClick(notif)}
            >
              <div className="notification-sender-avatar">
                {notif.sender.profilePhoto ? (
                  <img src={notif.sender.profilePhoto} alt={notif.sender.name} className="author-avatar-sm" />
                ) : (
                  <DefaultAvatarIcon />
                )}
              </div>
              <div className="notification-content">
                <p className="notification-text">
                  <strong>{notif.sender.name}</strong>
                  &nbsp;{getNotificationText(notif)}&nbsp;
                  <span className="notification-post-title">"{notif.post.title}"</span>
                </p>
                <span className="notification-date">
                  {new Date(notif.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))
        ) : (
          <p className="notification-none">You have no notifications.</p>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
