import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import WalletTopUp from '../components/WalletTopUp';
import { connectSocket, disconnectSocket, onSocketEvent, offSocketEvent } from '../services/socket';
import API_BASE_URL from '@/config';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    const [stats, setStats] = useState({
        wallet_balance: 0,
        questions_posted: 0,
        answers_given: 0
    });

    const fetchDashboardData = useCallback(async () => {
        try {
            const [sessionsRes, statsRes] = await Promise.all([
                fetch(`${API_BASE_URL}/student/sessions.php?student_id=${user.id}`),
                fetch(`${API_BASE_URL}/student/stats.php?student_id=${user.id}`)
            ]);

            const sessionsData = await sessionsRes.json();
            const statsData = await statsRes.json();

            if (Array.isArray(sessionsData)) {
                setSessions(sessionsData.filter(s => s.status === 'confirmed' || s.status === 'in_progress').slice(0, 3));
            }

            if (statsData) {
                setStats(statsData);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    }, [user.id]);

    useEffect(() => {
        if (user.id) fetchDashboardData();
    }, [user.id, fetchDashboardData]);

    // Socket.io Integration
    useEffect(() => {
        if (user.id) {
            connectSocket(user.id);

            const handleUpdate = (data) => {
                console.log('Real-time update received:', data);
                fetchDashboardData();
            };

            onSocketEvent('wallet_updated', handleUpdate);
            onSocketEvent('session_updated', handleUpdate);
            onSocketEvent('dashboard_update', handleUpdate);

            return () => {
                offSocketEvent('wallet_updated', handleUpdate);
                offSocketEvent('session_updated', handleUpdate);
                offSocketEvent('dashboard_update', handleUpdate);
                disconnectSocket();
            };
        }
    }, [user.id, fetchDashboardData]);

    const handleJoinRoom = (roomId) => {
        if (roomId) {
            navigate(`/room/${roomId}`);
        }
    };

    const initials = user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : 'ST';
    const displayUser = { ...user, name: `${user.first_name} ${user.last_name}`, initials };

    return (
        <Layout role="student" title="Dashboard" user={displayUser}>
            {/* Stats Row */}
            <div className="row g-4 mb-4">
                <div className="col-md-3">
                    <div className="glass-card">
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="text-white-50 mb-1">Upcoming Sessions</p>
                                <h3 className="fw-bold m-0">{sessions.length}</h3>
                            </div>
                            <div className="bg-primary bg-opacity-25 p-2 rounded">
                                <i className="fas fa-video text-primary"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="glass-card">
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="text-white-50 mb-1">Questions Posted</p>
                                <h3 className="fw-bold m-0 text-warning">{stats.questions_posted}</h3>
                            </div>
                            <div className="bg-warning bg-opacity-25 p-2 rounded">
                                <i className="fas fa-question-circle text-warning"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="glass-card">
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="text-white-50 mb-1">Wallet Balance</p>
                                <h3 className="fw-bold m-0 text-success">{stats.wallet_balance} XAF</h3>
                            </div>
                            <div className="bg-success bg-opacity-25 p-2 rounded">
                                <i className="fas fa-wallet text-success"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="glass-card">
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="text-white-50 mb-1">Answers Posted</p>
                                <h3 className="fw-bold m-0 text-info">{stats.answers_given}</h3>
                            </div>
                            <div className="bg-info bg-opacity-25 p-2 rounded">
                                <i className="fas fa-comment-dots text-info"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Wallet Top Up */}
            <div className="row mb-4">
                <div className="col-12">
                    <WalletTopUp user={user} onSuccess={fetchDashboardData} />
                </div>
            </div>

            <div className="row g-4">
                {/* Upcoming Sessions */}
                <div className="col-lg-8">
                    <div className="glass-card h-100">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="m-0 fw-bold">Upcoming Sessions</h5>
                            <button className="btn btn-sm text-primary" onClick={() => navigate('/student/sessions')}>View All</button>
                        </div>

                        <div className="d-flex flex-column gap-3">
                            {loading ? (
                                <div className="text-center py-4 text-white-50">Loading sessions...</div>
                            ) : sessions.length > 0 ? (
                                sessions.map((session) => (
                                    <div key={session.id} className="glass-card-strong p-3 d-flex align-items-center justify-content-between">
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="bg-dark rounded p-3 text-center" style={{ minWidth: '60px' }}>
                                                <span className="d-block fw-bold text-primary">{new Date(session.session_date).getDate()}</span>
                                                <small className="text-white-50">{new Date(session.session_date).toLocaleString('default', { month: 'short' }).toUpperCase()}</small>
                                            </div>
                                            <div>
                                                <h6 className="m-0 fw-bold">{session.topic || 'General Tutoring'}</h6>
                                                <p className="m-0 text-white-50 small">with {session.tutor_first_name} {session.tutor_last_name} • {session.start_time.substring(0, 5)}</p>
                                            </div>
                                        </div>
                                        {(() => {
                                            const now = new Date();
                                            const endTime = new Date(`${session.session_date}T${session.end_time}`);
                                            const startTime = new Date(`${session.session_date}T${session.start_time}`);
                                            const allowedEntryTime = new Date(startTime.getTime() - 10 * 60000);

                                            if (now > endTime) {
                                                return <button className="glass-btn-secondary btn-sm rounded-pill px-3" disabled>Expired</button>;
                                            } else if (now < allowedEntryTime) {
                                                return <button className="glass-btn-secondary btn-sm rounded-pill px-3" disabled>Starts Soon</button>;
                                            } else {
                                                return (
                                                    <button
                                                        className="glass-btn-secondary btn-sm rounded-pill px-3"
                                                        onClick={() => handleJoinRoom(session.room_id)}
                                                    >
                                                        Join Room
                                                    </button>
                                                );
                                            }
                                        })()}
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-4 text-white-50">
                                    <i className="fas fa-calendar-times fa-2x mb-2 d-block"></i>
                                    No upcoming sessions
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="col-lg-4">
                    <div className="glass-card h-100">
                        <h5 className="fw-bold mb-4">Quick Actions</h5>
                        <div className="d-grid gap-3">
                            <button
                                className="glass-btn w-100 d-flex align-items-center justify-content-center gap-2"
                                onClick={() => navigate('/student/sessions')}
                            >
                                <i className="fas fa-plus-circle"></i> Request New Session
                            </button>
                            <button
                                className="glass-btn-secondary w-100 d-flex align-items-center justify-content-center gap-2"
                                onClick={() => navigate('/student/tutors')}
                            >
                                <i className="fas fa-search"></i> Find Tutor
                            </button>
                            <button className="glass-btn-secondary w-100 d-flex align-items-center justify-content-center gap-2">
                                <i className="fas fa-question-circle"></i> Ask Question
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default StudentDashboard;
