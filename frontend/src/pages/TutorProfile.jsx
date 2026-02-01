import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import CreateSessionModal from '../components/CreateSessionModal';
import ReportModal from '../components/ReportModal';

const TutorProfile = () => {
    const { id } = useParams();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [tutor, setTutor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);

    useEffect(() => {
        const fetchTutorDetails = async () => {
            try {
                const response = await fetch(`http://localhost:8000/api/student/tutor_details.php?tutor_id=${id}`);
                const data = await response.json();
                if (response.ok) {
                    setTutor(data);
                } else {
                    console.error('Error fetching tutor details:', data.message);
                }
            } catch (error) {
                console.error('Error fetching tutor details:', error);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchTutorDetails();
    }, [id]);

    const handleRequestSession = () => {
        setIsModalOpen(true);
    };

    const handlePurchase = async (resource) => {
        if (!confirm(`Are you sure you want to purchase "${resource.title}" for $${resource.price}?`)) return;

        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:8000/api/resources/purchase.php', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    student_id: user.id,
                    resource_id: resource.id,
                    amount: resource.price
                }),
            });

            if (response.ok) {
                alert('Purchase successful! You can now download the file.');
                window.open(`http://localhost:8000/${resource.file_url}`, '_blank');
            } else {
                const data = await response.json();
                alert(data.message || 'Purchase failed.');
            }
        } catch (error) {
            console.error('Error purchasing resource:', error);
        }
    };

    const initials = user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : 'ST';
    const displayUser = { ...user, name: `${user.first_name} ${user.last_name}`, initials };

    if (loading) {
        return (
            <Layout role="student" title="Tutor Profile" user={displayUser}>
                <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                </div>
            </Layout>
        );
    }

    if (!tutor) {
        return (
            <Layout role="student" title="Tutor Profile" user={displayUser}>
                <div className="text-center py-5 text-white-50">
                    <i className="fas fa-user-slash fa-3x mb-3 d-block"></i>
                    Tutor not found.
                </div>
            </Layout>
        );
    }

    return (
        <Layout role="student" title="Tutor Profile" user={displayUser}>
            <div className="row g-4">
                {/* Left Column: Profile Card */}
                <div className="col-lg-4">
                    <div className="glass-card text-center mb-4">
                        <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white fw-bold fs-1 mx-auto mb-3" style={{ width: '100px', height: '100px' }}>
                            {tutor.first_name[0]}{tutor.last_name[0]}
                        </div>
                        <h4 className="fw-bold mb-1">{tutor.first_name} {tutor.last_name}</h4>
                        <div className="text-warning mb-3">
                            <i className="fas fa-star me-1"></i>
                            {tutor.average_rating} ({tutor.total_reviews} reviews)
                        </div>
                        <p className="text-white-50 mb-4">{tutor.bio || "No bio available."}</p>

                        <div className="d-flex justify-content-center gap-4 mb-4">
                            <div>
                                <h5 className="fw-bold m-0">{tutor.sessions_completed}</h5>
                                <small className="text-white-50">Sessions</small>
                            </div>
                            <div>
                                <h5 className="fw-bold m-0 text-success">${tutor.hourly_rate}</h5>
                                <small className="text-white-50">Hourly Rate</small>
                            </div>
                        </div>

                        <button className="glass-btn w-100" onClick={handleRequestSession}>
                            Request Session
                        </button>
                        <button 
                            className="btn btn-outline-danger w-100 mt-3 rounded-pill"
                            onClick={() => setShowReportModal(true)}
                        >
                            <i className="fas fa-flag me-2"></i>Report Tutor
                        </button>
                    </div>

                    {/* Resources Section */}
                    <div className="glass-card">
                        <h5 className="fw-bold mb-3">Resources</h5>
                        {tutor.resources && tutor.resources.length > 0 ? (
                            <div className="d-flex flex-column gap-3">
                                {tutor.resources.map((resource) => (
                                    <div key={resource.id} className="glass-card-strong p-3">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <h6 className="fw-bold m-0">{resource.title}</h6>
                                            {resource.is_premium == 1 ? (
                                                <span className="badge bg-warning text-dark">Premium</span>
                                            ) : (
                                                <span className="badge bg-success">Free</span>
                                            )}
                                        </div>
                                        <p className="text-white-50 small mb-2">{resource.description}</p>
                                        <div className="d-flex justify-content-between align-items-center">
                                            <span className="text-success fw-bold">
                                                {resource.price > 0 ? `$${resource.price}` : 'Free'}
                                            </span>
                                            {resource.is_purchased == 1 ? (
                                                <button 
                                                    className="btn btn-sm btn-success rounded-pill"
                                                    disabled
                                                >
                                                    <i className="fas fa-check me-1"></i> Owned
                                                </button>
                                            ) : (
                                                <button 
                                                    className="btn btn-sm btn-outline-light rounded-pill"
                                                    onClick={() => handlePurchase(resource)}
                                                >
                                                    {parseFloat(resource.price) > 0 ? 'Buy' : 'Download'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-white-50 text-center m-0">No resources uploaded.</p>
                        )}
                    </div>
                </div>

                {/* Right Column: Reviews */}
                <div className="col-lg-8">
                    <div className="glass-card h-100">
                        <h5 className="fw-bold mb-4">Student Reviews</h5>
                        {tutor.reviews && tutor.reviews.length > 0 ? (
                            <div className="d-flex flex-column gap-4">
                                {tutor.reviews.map((review) => (
                                    <div key={review.id} className="border-bottom border-white-50 pb-4 last-border-0">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="rounded-circle bg-secondary d-flex align-items-center justify-content-center text-white fw-bold" style={{ width: '40px', height: '40px' }}>
                                                    {review.first_name[0]}
                                                </div>
                                                <div>
                                                    <h6 className="fw-bold m-0">{review.first_name} {review.last_name}</h6>
                                                    <small className="text-white-50">{new Date(review.created_at).toLocaleDateString()}</small>
                                                </div>
                                            </div>
                                            <div className="text-warning">
                                                {[...Array(5)].map((_, i) => (
                                                    <i key={i} className={`fas fa-star ${i < review.rating ? '' : 'text-white-50'}`}></i>
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-white-50 m-0">{review.comment}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-5 text-white-50">
                                <i className="fas fa-comment-slash fa-2x mb-3 d-block"></i>
                                No reviews yet.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ReportModal
                isOpen={showReportModal}
                onClose={() => setShowReportModal(false)}
                reportedUserId={tutor.id}
                reportedUserName={`${tutor.first_name} ${tutor.last_name}`}
            />

            <CreateSessionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                userId={user.id}
                role="student"
            // We could pre-fill tutor info here if supported by the modal
            />
        </Layout>
    );
};

export default TutorProfile;
