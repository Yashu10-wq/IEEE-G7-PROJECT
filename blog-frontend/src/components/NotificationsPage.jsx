import React, { useState, useEffect, useRef } from 'react';
import api from '../api';

const NotificationsPage = ({ user, setRoute, onNotificationsRead }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Stabilize the callback ref to prevent infinite re-render loops
  const onReadRef = useRef(onNotificationsRead);
  onReadRef.current = onNotificationsRead;

  useEffect(() => {
    let cancelled = false;
    const fetchAndMarkRead = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const response = await api.get('/notifications');
        if (cancelled) return;
        setNotifications(response.data);

        await api.put('/notifications/read');

        if (onReadRef.current) {
          onReadRef.current();
        }

      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Failed to fetch notifications.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchAndMarkRead();
    return () => { cancelled = true; };
  }, [user]);

  const getNotificationText = (notification) => {
    if (notification.type === 'like') {
      return <span>liked your post:</span>;
    }
    if (notification.type === 'comment') {
      return <span>commented on your post:</span>;
    }
    return <span>interacted with your post:</span>;
  };

  if (loading) return <p className="loading-message">Loading notifications...</p>;
  if (error) return <p className="loading-message" style={{ color: 'var(--color-danger)' }}>{error}</p>;

  return (
    <div className="notif-container">
      <div className="notif-header">
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
          Notifications
          {notifications.length > 0 && <span className="notif-count">{notifications.length}</span>}
        </h2>
      </div>

      <div className="notif-list">
        {notifications.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem 0' }}>You have no new notifications.</p>
        ) : (
          notifications.map(notif => (
            <div
              key={notif._id}
              className={`notif-item ${!notif.read ? 'unread' : ''}`}
              // --- FIX #1: Only make it clickable if the post exists ---
              onClick={() => {
                if (notif.post) {
                  setRoute({ page: 'single-blog', blogId: notif.post._id });
                }
              }}
              // Make non-clickable posts look different
              style={{ cursor: notif.post ? 'pointer' : 'default' }}
            >
              <img
                src={notif.sender.profilePhoto && notif.sender.profilePhoto.trim() !== '' ? notif.sender.profilePhoto : `https://ui-avatars.com/api/?name=${encodeURIComponent(notif.sender.name)}&background=8b5cf6&color=fff`}
                alt={notif.sender.name}
                className="notif-avatar"
                onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(notif.sender.name)}&background=8b5cf6&color=fff`; }}
              />

              <div className="notif-content">
                <p>
                  <strong>{notif.sender.name}</strong>
                  &nbsp;{getNotificationText(notif)}&nbsp;

                  {/* --- FIX #2: Use optional chaining (?.) and a fallback --- */}
                  <span style={{ color: 'var(--color-primary)', fontStyle: notif.post ? 'normal' : 'italic' }}>
                    "{notif.post?.title || 'a deleted post'}"
                  </span>
                </p>
                <div className="notif-time">{new Date(notif.createdAt).toLocaleString()}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;