import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import CreateSessionModal from '../components/CreateSessionModal';
import ReportModal from '../components/ReportModal';

import { useNavigate } from 'react-router-dom';

const TutorSessions = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [sessions, setSessions] = useState([]);
    const [marketplaceSessions, setMarketplaceSessions] = useState([]);
    const [myOffers, setMyOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('my-sessions');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportTarget, setReportTarget] = useState({ id: null, name: '' });
    const [reportSessionId, setReportSessionId] = useState(null);

    const openReportModal = (user, sessionId) => {
        setReportTarget(user);
        setReportSessionId(sessionId);
        setShowReportModal(true);
    };

    const fetchSessions = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/tutor/sessions.php?tutor_id=${user.id}`);
            const data = await response.json();
            if (Array.isArray(data)) {
                setSessions(data);
            } else {
                setSessions([]);
            }
        } catch (error) {
            console.error('Error fetching sessions:', error);
        } finally {
            setLoading(false);
        }
    }, [user.id]);

    const fetchMarketplace = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/sessions/marketplace.php?role=tutor`);
            const data = await response.json();
            if (Array.isArray(data)) {
                setMarketplaceSessions(data);
            } else {
                setMarketplaceSessions([]);
            }
        } catch (error) {
            console.error('Error fetching marketplace:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchMyOffers = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/sessions/my_posts.php?user_id=${user.id}&role=tutor`);
            const data = await response.json();
            if (Array.isArray(data)) {
                setMyOffers(data);
            } else {
                setMyOffers([]);
            }
        } catch (error) {
            console.error('Error fetching my offers:', error);
        } finally {
            setLoading(false);
        }
    }, [user.id]);

    useEffect(() => {
        if (user.id) {
            if (activeTab === 'my-sessions') {
                fetchSessions();
            } else if (activeTab === 'marketplace') {
                fetchMarketplace();
            } else if (activeTab === 'my-offers') {
                fetchMyOffers();
            }
        }
    }, [user.id, activeTab, fetchSessions, fetchMarketplace, fetchMyOffers]);

    const handleAcceptSession = async (sessionId) => {
        try {
            const response = await fetch('http://localhost:8000/api/sessions/accept.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_id: sessionId,
                    user_id: user.id,
                    role: 'tutor'
                })
            });

            const result = await response.json();
            if (response.ok) {
                alert("You have accepted the session request!");
                setActiveTab('my-sessions');
                fetchSessions();
            } else {
                alert(result.message || "Failed to accept session.");
            }
        } catch (error) {
            console.error('Error accepting session:', error);
        }
    };

    const handleCompleteSession = async (sessionId) => {
        if (!confirm('Mark this session as complete and release funds?')) return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8000/api/sessions/complete.php', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ booking_id: sessionId })
            });
            const data = await response.json();
            if (response.ok) {
                alert('Session completed and funds released!');
                fetchSessions();
            } else {
                alert(data.message || 'Failed to complete session');
            }
        } catch (error) {
            console.error('Error completing session:', error);
        }
    };

    const handleJoinRoom = (roomId) => {
        if (roomId) {
            navigate(`/room/${roomId}`);
        }
    };

    const initials = user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : 'TR';
    const displayUser = { ...user, name: `${user.first_name} ${user.last_name}`, initials };

    const getDisplayData = () => {
        switch (activeTab) {
            case 'my-sessions': return sessions;
            case 'marketplace': return marketplaceSessions;
            case 'my-offers': return myOffers;
            default: return [];
        }
    };

    return (
        <Layout role="tutor" title="My Sessions" user={displayUser}>
            <div className="glass-card mb-4">
                <div className="d-flex justify-content-between align-items-center">
                    <div className="d-flex gap-3">
                        <button
                            className={`btn ${activeTab === 'my-sessions' ? 'btn-primary' : 'btn-outline-light'} rounded-pill px-4`}
                            onClick={() => setActiveTab('my-sessions')}
                        >
                            My Sessions
                        </button>
                        <button
                            className={`btn ${activeTab === 'marketplace' ? 'btn-primary' : 'btn-outline-light'} rounded-pill px-4`}
                            onClick={() => setActiveTab('marketplace')}
                        >
                            Student Requests
                        </button>
                        <button
                            className={`btn ${activeTab === 'my-offers' ? 'btn-primary' : 'btn-outline-light'} rounded-pill px-4`}
                            onClick={() => setActiveTab('my-offers')}
                        >
                            My Offers
                        </button>
                    </div>
                    <button
                        className="glass-btn btn-sm"
                        onClick={() => setIsModalOpen(true)}
                    >
                        <i className="fas fa-plus me-2"></i>Post Session Offer
                    </button>
                </div>
            </div>

            <div className="glass-card">
                <div className="table-responsive">
                    <table className="table text-white">
                        <thead>
                            <tr>
                                <th className="bg-transparent text-white-50 border-0">
                                    {activeTab === 'my-sessions' ? 'Student' : (activeTab === 'marketplace' ? 'Requested By' : 'Status')}
                                </th>
                                <th className="bg-transparent text-white-50 border-0">Course & Topic</th>
                                <th className="bg-transparent text-white-50 border-0">Date & Time</th>
                                <th className="bg-transparent text-white-50 border-0">Price</th>
                                <th className="bg-transparent text-white-50 border-0">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" className="text-center py-5 bg-transparent border-0">
                                    <div className="spinner-border text-primary"></div>
                                </td></tr>
                            ) : getDisplayData().length > 0 ? (
                                getDisplayData().map((session) => (
                                    <tr key={session.id}>
                                        <td className="bg-transparent border-white-50 align-middle">
                                            {activeTab === 'my-offers' ? (
                                                <span className="badge bg-warning text-dark rounded-pill">Pending</span>
                                            ) : (
                                                <div className="d-flex align-items-center gap-2">
                                                    <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white fw-bold" style={{ width: '32px', height: '32px' }}>
                                                        {session.first_name ? session.first_name[0] : 'S'}
                                                    </div>
                                                    <span>{session.first_name} {session.last_name}</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="bg-transparent border-white-50 align-middle">
                                            <div className="fw-bold">{session.topic || 'General Tutoring'}</div>
                                            <small className="text-white-50">{session.course_code || session.course_name}</small>
                                        </td>
                                        <td className="bg-transparent border-white-50 align-middle">
                                            {new Date(session.session_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            <br />
                                            <small className="text-white-50">{session.start_time.substring(0, 5)} - {session.end_time.substring(0, 5)}</small>
                                        </td>
                                        <td className="bg-transparent border-white-50 align-middle">
                                            <span className="text-success fw-bold">${session.total_price}</span>
                                        </td>
                                        <td className="bg-transparent border-white-50 align-middle">
                                            {activeTab === 'my-sessions' ? (
                                                <div className="d-flex gap-2">
                                                    {(session.status === 'confirmed' || session.status === 'in_progress') && (
                                                        (() => {
                                                            const now = new Date();
                                                            const endTime = new Date(`${session.session_date}T${session.end_time}`);
                                                            const startTime = new Date(`${session.session_date}T${session.start_time}`);
                                                            const allowedEntryTime = new Date(startTime.getTime() - 10 * 60000);

                                                            if (now > endTime) {
                                                                return <button className="btn btn-sm btn-secondary rounded-pill px-3" disabled>Expired</button>;
                                                            } else if (now < allowedEntryTime) {
                                                                return <button className="btn btn-sm btn-outline-light rounded-pill px-3" disabled>Starts Soon</button>;
                                                            } else {
                                                                return (
                                                                    <div className="d-flex gap-2">
                                                                        <button
                                                                            className="btn btn-sm btn-primary rounded-pill px-3"
                                                                            onClick={() => handleJoinRoom(session.room_id)}
                                                                        >
                                                                            Join Room
                                                                        </button>
                                                                        <button
                                                                            className="btn btn-sm btn-outline-success rounded-pill px-3"
                                                                            onClick={() => handleCompleteSession(session.id)}
                                                                        >
                                                                            Complete (Dev)
                                                                        </button>
                                                                    </div>
                                                                );
                                                            }
                                                        })()
                                                    )}
                                                    <span className={`badge rounded-pill ${session.status === 'confirmed' ? 'bg-success' : 'bg-secondary'}`}>
                                                        {session.status}
                                                    </span>
                                                    <button 
                                                        className="btn btn-sm btn-outline-danger rounded-circle"
                                                        title="Report Student"
                                                        onClick={() => openReportModal(
                                                            { 
                                                                id: session.student_id, 
                                                                name: `${session.first_name} ${session.last_name}` 
                                                            }, 
                                                            session.id
                                                        )}
                                                    >
                                                        <i className="fas fa-flag"></i>
                                                    </button>
                                                </div>
                                            ) : activeTab === 'marketplace' ? (
                                                (() => {
                                                    const now = new Date();
                                                    const endTime = new Date(`${session.session_date}T${session.end_time}`);
                                                    if (now > endTime) {
                                                        return <button className="btn btn-sm btn-secondary rounded-pill px-3" disabled>Expired</button>;
                                                    }
                                                    return (
                                                        <button
                                                            className="btn btn-sm btn-success rounded-pill px-3"
                                                            onClick={() => handleAcceptSession(session.id)}
                                                        >
                                                            Accept Request
                                                        </button>
                                                    );
                                                })()
                                            ) : (
                                                <button className="btn btn-sm btn-outline-light rounded-pill px-3" disabled>Waiting for Student</button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="5" className="text-center py-5 text-white-50 bg-transparent border-0">
                                    <i className="fas fa-calendar-times fa-3x mb-3 d-block"></i>
                                    No sessions found
                                </td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <ReportModal
                isOpen={showReportModal}
                onClose={() => setShowReportModal(false)}
                reportedUserId={reportTarget.id}
                reportedUserName={reportTarget.name}
                sessionId={reportSessionId}
            />

            <CreateSessionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                userId={user.id}
                role="tutor"
                onSuccess={() => {
                    setActiveTab('my-offers');
                    fetchMyOffers();
                }}
            />
        </Layout>
    );
};

export default TutorSessions;
