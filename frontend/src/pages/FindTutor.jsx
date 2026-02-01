import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import CreateSessionModal from '../components/CreateSessionModal';

import { useNavigate } from 'react-router-dom';

const FindTutor = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [tutors, setTutors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    // const [selectedTutor, setSelectedTutor] = useState(null);

    useEffect(() => {
        const fetchTutors = async () => {
            try {
                const response = await fetch('http://localhost:8000/api/student/tutors.php');
                const data = await response.json();
                if (Array.isArray(data)) {
                    setTutors(data);
                } else {
                    setTutors([]);
                }
            } catch (error) {
                console.error('Error fetching tutors:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTutors();
    }, []);

    // const handleRequestSession = (tutor) => {
    //     setSelectedTutor(tutor);
    //     setIsModalOpen(true);
    // };

    const initials = user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : 'ST';
    const displayUser = { ...user, name: `${user.first_name} ${user.last_name}`, initials };

    return (
        <Layout role="student" title="Find a Tutor" user={displayUser}>
            <div className="row g-4">
                {loading ? (
                    <div className="col-12 text-center py-5">
                        <div className="spinner-border text-primary"></div>
                    </div>
                ) : tutors.length > 0 ? (
                    tutors.map((tutor) => (
                        <div key={tutor.id} className="col-md-6 col-lg-4">
                            <div className="glass-card h-100 d-flex flex-column">
                                <div className="d-flex align-items-center gap-3 mb-3">
                                    <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white fw-bold fs-4" style={{ width: '64px', height: '64px' }}>
                                        {tutor.first_name[0]}{tutor.last_name[0]}
                                    </div>
                                    <div>
                                        <h5 className="fw-bold m-0">{tutor.first_name} {tutor.last_name}</h5>
                                        <div className="text-warning small">
                                            <i className="fas fa-star me-1"></i>
                                            {tutor.average_rating || 'New'}
                                        </div>
                                    </div>
                                </div>

                                <p className="text-white-50 small mb-3 flex-grow-1">
                                    {tutor.bio || "No bio available."}
                                </p>

                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <div className="text-white-50 small">
                                        <i className="fas fa-chalkboard-teacher me-2"></i>
                                        {tutor.sessions_completed} Sessions
                                    </div>
                                    <div className="text-success fw-bold">
                                        ${tutor.hourly_rate}/hr
                                    </div>
                                </div>

                                <button
                                    className="glass-btn w-100"
                                    onClick={() => navigate(`/student/tutor/${tutor.id}`)}
                                >
                                    View Profile
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-12 text-center py-5 text-white-50">
                        <i className="fas fa-users-slash fa-3x mb-3 d-block"></i>
                        No tutors found.
                    </div>
                )}
            </div>

            <CreateSessionModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedTutor(null);
                }}
                userId={user.id}
                role="student"
            // In the future, we can pass selectedTutor.id to pre-fill or target the request
            />
        </Layout>
    );
};

export default FindTutor;
