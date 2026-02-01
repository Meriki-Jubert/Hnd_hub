import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import CreateSessionModal from '../components/CreateSessionModal';
import ReportModal from '../components/ReportModal';

import { useNavigate } from 'react-router-dom';

const StudentSessions = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [sessions, setSessions] = useState([]);
    const [marketplaceSessions, setMarketplaceSessions] = useState([]);
    const [myRequests, setMyRequests] = useState([]);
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

    const fetchSessions = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/student/sessions.php?student_id=${user.id}`);
            const data = await response.json();
            if (Array.isArray(data)) {
                setSessions(data);
            } else {
                setSessions([]);
            }
        } catch (error) {
            console.error('Error fetching student sessions:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMarketplace = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/sessions/marketplace.php?role=student`);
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
    };

    const fetchMyRequests = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/sessions/my_posts.php?user_id=${user.id}&role=student`);
            const data = await response.json();
            if (Array.isArray(data)) {
                setMyRequests(data);
            } else {
                setMyRequests([]);
            }
        } catch (error) {
            console.error('Error fetching my requests:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user.id) {
            if (activeTab === 'my-sessions') {
                fetchSessions();
            } else if (activeTab === 'marketplace') {
                fetchMarketplace();
            } else if (activeTab === 'my-requests') {
                fetchMyRequests();
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user.id, activeTab]);

    const handleAcceptSession = async (sessionId) => {
        try {
            const response = await fetch('http://localhost:8000/api/sessions/accept.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_id: sessionId,
                    user_id: user.id,
                    role: 'student'
                })
            });

            const result = await response.json();
            if (response.ok) {
                alert("You have booked the session!");
                setActiveTab('my-sessions');
                fetchSessions();
            } else {
                alert(result.message || "Failed to book session.");
            }
        } catch (error) {
            console.error('Error booking session:', error);
        }
    };

    const handleJoinRoom = (roomId) => {
        if (roomId) {
            navigate(`/room/${roomId}`);
        }
    };

    const initials = user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : 'ST';
    const displayUser = { ...user, name: `${user.first_name} ${user.last_name}`, initials };

    const getDisplayData = () => {
        switch (activeTab) {
            case 'my-sessions': return sessions;
            case 'marketplace': return marketplaceSessions;
            case 'my-requests': return myRequests;
            default: return [];
        }
    };

    return (
        <Layout role="student" title="My Sessions" user={displayUser}>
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
                            Available Sessions
                        </button>
                        <button
                            className={`btn ${activeTab === 'my-requests' ? 'btn-primary' : 'btn-outline-light'} rounded-pill px-4`}
                            onClick={() => setActiveTab('my-requests')}
                        >
                            My Requests
                        </button>
                    </div>
                    <button
                        className="glass-btn btn-sm"
                        onClick={() => setIsModalOpen(true)}
                    >
                        <i className="fas fa-plus me-2"></i>Request Session
                    </button>
                </div>
            </div>

            <div className="glass-card">
                <div className="table-responsive">
                    <table className="table text-white">
                        <thead>
                            <tr>
                                <th className="bg-transparent text-white-50 border-0">
                                    {activeTab === 'my-sessions' ? 'Tutor' : (activeTab === 'marketplace' ? 'Offered By' : 'Status')}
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
                                            {activeTab === 'my-requests' ? (
                                                <span className="badge bg-warning text-dark rounded-pill">Pending</span>
                                            ) : (
                                                <div className="d-flex align-items-center gap-2">
                                                    <div className="rounded-circle bg-info d-flex align-items-center justify-content-center text-white fw-bold" style={{ width: '32px', height: '32px' }}>
                                                        {session.tutor_first_name ? session.tutor_first_name[0] : (session.first_name ? session.first_name[0] : 'T')}
                                                    </div>
                                                    <span>{session.tutor_first_name || session.first_name} {session.tutor_last_name || session.last_name}</span>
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
                                                                    <button
                                                                        className="btn btn-sm btn-primary rounded-pill px-3"
                                                                        onClick={() => handleJoinRoom(session.room_id)}
                                                                    >
                                                                        Join Room
                                                                    </button>
                                                                );
                                                            }
                                                        })()
                                                    )}
                                                    <span className={`badge rounded-pill ${session.status === 'confirmed' ? 'bg-success' : 'bg-secondary'}`}>
                                                        {session.status}
                                                    </span>
                                                    <button 
                                                        className="btn btn-sm btn-outline-danger rounded-circle"
                                                        title="Report Tutor"
                                                        onClick={() => openReportModal(
                                                            { 
                                                                id: session.tutor_id || session.user_id, 
                                                                name: `${session.tutor_first_name || session.first_name} ${session.tutor_last_name || session.last_name}` 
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
                                                            Book Now
                                                        </button>
                                                    );
                                                })()
                                            ) : (
                                                <button className="btn btn-sm btn-outline-light rounded-pill px-3" disabled>Waiting for Tutor</button>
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

            {/* Report Modal */}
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
                role="student"
                onSuccess={() => {
                    setActiveTab('my-requests');
                    fetchMyRequests();
                }}
            />
        </Layout>
    );
};

export default StudentSessions;
