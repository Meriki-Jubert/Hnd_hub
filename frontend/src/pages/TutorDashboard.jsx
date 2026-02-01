import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import ResourceUploadModal from '../components/ResourceUploadModal';

const TutorDashboard = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [stats, setStats] = useState({
        wallet_balance: 0,
        pending_requests: 0,
        total_students: 0,
        average_rating: 0
    });
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, sessionsRes] = await Promise.all([
                    fetch(`http://localhost:8000/api/tutor/stats.php?tutor_id=${user.id}`),
                    fetch(`http://localhost:8000/api/tutor/sessions.php?tutor_id=${user.id}`)
                ]);

                const statsData = await statsRes.json();
                const sessionsData = await sessionsRes.json();

                setStats(statsData);
                if (Array.isArray(sessionsData)) {
                    setSessions(sessionsData.filter(s => s.status === 'confirmed' || s.status === 'in_progress').slice(0, 5));
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        if (user.id) fetchDashboardData();
    }, [user.id]);

    const handleJoinRoom = (roomId) => {
        if (roomId) {
            navigate(`/room/${roomId}`);
        }
    };

    const initials = user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : 'TR';
    const displayUser = { ...user, name: `${user.first_name} ${user.last_name}`, initials };

    return (
        <Layout role="tutor" title="Tutor Dashboard" user={displayUser}>
            {/* Stats Row */}
            <div className="row g-4 mb-4">
                <div className="col-md-3">
                    <div className="glass-card">
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="text-white-50 mb-1">Total Earnings</p>
                                <h3 className="fw-bold m-0 text-success">{stats.wallet_balance}</h3>
                            </div>
                            <div className="bg-success bg-opacity-25 p-2 rounded">
                                <i className="fas fa-dollar-sign text-success"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="glass-card">
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="text-white-50 mb-1">Pending Requests</p>
                                <h3 className="fw-bold m-0 text-primary">{stats.pending_requests}</h3>
                            </div>
                            <div className="bg-primary bg-opacity-25 p-2 rounded">
                                <i className="fas fa-user-clock text-primary"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="glass-card">
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="text-white-50 mb-1">Total Students</p>
                                <h3 className="fw-bold m-0 text-info">{stats.total_students}</h3>
                            </div>
                            <div className="bg-info bg-opacity-25 p-2 rounded">
                                <i className="fas fa-users text-info"></i>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="glass-card">
                        <div className="d-flex justify-content-between align-items-start">
                            <div>
                                <p className="text-white-50 mb-1">Rating</p>
                                <h3 className="fw-bold m-0 text-warning">{stats.average_rating}</h3>
                            </div>
                            <div className="bg-warning bg-opacity-25 p-2 rounded">
                                <i className="fas fa-star text-warning"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                {/* Upcoming Sessions */}
                <div className="col-lg-8">
                    <div className="glass-card h-100">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h5 className="fw-bold m-0">Upcoming Sessions</h5>
                            <button className="btn btn-sm text-primary" onClick={() => navigate('/tutor/sessions')}>View All</button>
                        </div>
                        <div className="table-responsive">
                            <table className="table text-white">
                                <thead>
                                    <tr>
                                        <th className="bg-transparent text-white-50 border-0">Student</th>
                                        <th className="bg-transparent text-white-50 border-0">Topic</th>
                                        <th className="bg-transparent text-white-50 border-0">Date</th>
                                        <th className="bg-transparent text-white-50 border-0">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="4" className="text-center py-4 bg-transparent border-0">Loading...</td></tr>
                                    ) : sessions.length > 0 ? (
                                        sessions.map((session) => (
                                            <tr key={session.id}>
                                                <td className="bg-transparent border-white-50 align-middle">
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white fw-bold" style={{ width: '32px', height: '32px' }}>
                                                            {session.first_name ? session.first_name[0] : 'S'}
                                                        </div>
                                                        <span>{session.first_name} {session.last_name}</span>
                                                    </div>
                                                </td>
                                                <td className="bg-transparent border-white-50 align-middle">
                                                    <div className="fw-bold">{session.topic || 'General'}</div>
                                                    <small className="text-white-50">{session.course_code || session.course_name}</small>
                                                </td>
                                                <td className="bg-transparent border-white-50 align-middle">
                                                    {new Date(session.session_date).toLocaleDateString()}
                                                </td>
                                                <td className="bg-transparent border-white-50 align-middle">
                                                    {(() => {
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
                                                    })()}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center py-4 text-white-50 bg-transparent border-0">No upcoming sessions</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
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
                                onClick={() => navigate('/tutor/sessions')}
                            >
                                <i className="fas fa-plus-circle"></i> Post Session Offer
                            </button>
                            <button
                                className="glass-btn-secondary w-100 d-flex align-items-center justify-content-center gap-2"
                                onClick={() => setIsResourceModalOpen(true)}
                            >
                                <i className="fas fa-cloud-upload-alt"></i> Upload Resource
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <ResourceUploadModal
                isOpen={isResourceModalOpen}
                onClose={() => setIsResourceModalOpen(false)}
                tutorId={user.id}
                onUploadSuccess={() => window.location.reload()}
            />
        </Layout>
    );
};

export default TutorDashboard;
