import React, { useState, useEffect } from 'react';

const NotificationInbox = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const response = await fetch(`http://localhost:8000/api/notifications/read.php?user_id=${user.id}`);
            const data = await response.json();
            if (data.notifications) {
                setNotifications(data.notifications);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await fetch('http://localhost:8000/api/notifications/mark_read.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notification_id: id })
            });
            // Update UI locally
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    return (
        <div className="glass-card p-0 overflow-hidden">
            <div className="p-3 border-bottom border-secondary">
                <h5 className="m-0 text-white">Notifications</h5>
            </div>
            <div className="list-group list-group-flush" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {loading ? (
                    <div className="p-4 text-center text-white-50">Loading...</div>
                ) : notifications.length === 0 ? (
                    <div className="p-4 text-center text-white-50">No notifications</div>
                ) : (
                    notifications.map(n => (
                        <div 
                            key={n.id} 
                            className={`list-group-item bg-transparent text-white border-secondary ${n.is_read == 0 ? 'bg-opacity-10 bg-primary' : ''}`}
                            onClick={() => markAsRead(n.id)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div className="d-flex w-100 justify-content-between">
                                <h6 className="mb-1 fw-bold">{n.title}</h6>
                                <small className="text-white-50">{new Date(n.created_at).toLocaleDateString()}</small>
                            </div>
                            <p className="mb-1 small">{n.message}</p>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default NotificationInbox;
