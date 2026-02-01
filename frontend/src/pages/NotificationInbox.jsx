import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';

const NotificationInbox = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // 'all', 'unread'

    const fetchNotifications = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/notifications/read.php?user_id=${user.id}`);
            const data = await response.json();
            if (data.notifications) {
                setNotifications(data.notifications);
                setUnreadCount(data.unread_count);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    }, [user.id]);

    useEffect(() => {
        if (user.id) {
            fetchNotifications();
        }
    }, [user.id, fetchNotifications]);

    const handleMarkAsRead = async (id) => {
        try {
            const response = await fetch('http://localhost:8000/api/notifications/mark_read.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notification_id: id })
            });
            if (response.ok) {
                // Update local state
                setNotifications(prev => prev.map(n => 
                    n.id === id ? { ...n, is_read: 1 } : n
                ));
                setUnreadCount(prev => Math.max(0, prev - 1));
            }
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    const filteredNotifications = notifications.filter(n => {
        if (filter === 'unread') return n.is_read == 0;
        return true;
    });

    return (
        <Layout role={user.role}>
            <div className="container mt-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2 className="text-white">Notifications</h2>
                    <div className="btn-group">
                        <button 
                            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline-light'}`}
                            onClick={() => setFilter('all')}
                        >
                            All
                        </button>
                        <button 
                            className={`btn ${filter === 'unread' ? 'btn-primary' : 'btn-outline-light'}`}
                            onClick={() => setFilter('unread')}
                        >
                            Unread {unreadCount > 0 && <span className="badge bg-danger ms-1">{unreadCount}</span>}
                        </button>
                    </div>
                </div>

                <div className="glass-card">
                    {loading ? (
                        <div className="text-center py-5 text-white">Loading...</div>
                    ) : filteredNotifications.length > 0 ? (
                        <div className="list-group list-group-flush bg-transparent">
                            {filteredNotifications.map(notification => (
                                <div key={notification.id} className={`list-group-item bg-transparent text-white border-white-50 p-3 ${notification.is_read == 0 ? 'fw-bold' : ''}`}>
                                    <div className="d-flex justify-content-between align-items-start">
                                        <div>
                                            <div className="mb-1">{notification.message}</div>
                                            <small className="text-white-50">
                                                {new Date(notification.created_at).toLocaleString()}
                                            </small>
                                        </div>
                                        {notification.is_read == 0 && (
                                            <button 
                                                className="btn btn-sm btn-link text-info text-decoration-none"
                                                onClick={() => handleMarkAsRead(notification.id)}
                                            >
                                                Mark as Read
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-5 text-white-50">
                            <i className="fas fa-bell-slash fa-3x mb-3"></i>
                            <p>No notifications found.</p>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default NotificationInbox;
