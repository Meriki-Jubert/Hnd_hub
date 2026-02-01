import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const BannedPage = () => {
    const navigate = useNavigate();
    const [banDetails, setBanDetails] = useState(null);
    const [appealText, setAppealText] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchBanStatus = async () => {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) {
                navigate('/login');
                return;
            }

            try {
                const response = await fetch(`http://localhost:8000/api/user/ban_status.php?user_id=${user.id}`);
                const data = await response.json();
                
                if (data.is_banned) {
                    setBanDetails(data);
                    if (data.appeal_text) setAppealText(data.appeal_text);
                } else {
                    // Not banned, redirect to home
                    navigate('/');
                }
            } catch (error) {
                console.error("Error checking ban status:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchBanStatus();
    }, [navigate]);

    const handleAppealSubmit = async (e) => {
        e.preventDefault();
        if (appealText.length < 50 || appealText.length > 2000) {
            setMessage('Appeal explanation must be between 50 and 2000 characters.');
            return;
        }
        setSubmitting(true);
        setMessage('');

        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) return;

        try {
            const response = await fetch(`${API_BASE_URL}/user/submit_appeal.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_id: user.id,
                    appeal_text: appealText
                }),
            });

            const result = await response.json();
            if (response.ok) {
                setMessage('Appeal submitted successfully.');
                setBanDetails(prev => ({ ...prev, appeal_status: 'pending', appeal_text: appealText }));
            } else {
                setMessage(result.message || 'Failed to submit appeal.');
            }
        } catch (error) {
            setMessage('An error occurred. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/login');
    };

    if (loading) {
        return (
            <div className="min-vh-100 bg-dark d-flex align-items-center justify-content-center text-white">
                <div className="spinner-border text-danger" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (!banDetails) return null;

    // Calculate deadline (30 days from ban creation)
    const banDate = new Date(banDetails.created_at);
    const deadlineDate = new Date(banDate.getTime() + 30 * 24 * 60 * 60 * 1000);
    const now = new Date();
    const isDeadlinePassed = now > deadlineDate;

    // Expiration display
    let expirationText = 'Permanent';
    if (banDetails.expires_at) {
        const expires = new Date(banDetails.expires_at);
        expirationText = expires.toLocaleDateString() + ' ' + expires.toLocaleTimeString();
        if (expires.getFullYear() > 3000) expirationText = 'Permanent'; // Arbitrary far future check
    } else if (banDetails.duration_type === 'permanent') {
        expirationText = 'Permanent';
    }

    return (
        <div className="min-vh-100 bg-dark d-flex align-items-center justify-content-center p-4">
            <div className="glass-card p-5 text-center" style={{ maxWidth: '800px', width: '100%' }}>
                <div className="mb-4">
                    <i className="fas fa-ban fa-5x text-danger mb-3"></i>
                    <h1 className="fw-bold text-white mb-2">Account Suspended</h1>
                    <p className="text-white-50 fs-5">Your access to this platform has been restricted.</p>
                </div>

                <div className="alert alert-danger bg-danger bg-opacity-10 border-danger mb-4 text-start">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                        <h5 className="alert-heading fw-bold m-0"><i className="fas fa-info-circle me-2"></i>Violation Details</h5>
                        <span className="badge bg-danger">Ref ID: #{banDetails.ban_id || 'N/A'}</span>
                    </div>
                    <hr className="border-danger opacity-25" />
                    <div className="row g-2">
                        <div className="col-md-6">
                            <p className="mb-1"><strong>Reason:</strong> {banDetails.reason}</p>
                            {banDetails.custom_reason && <p className="mb-1 text-muted small">"{banDetails.custom_reason}"</p>}
                        </div>
                        <div className="col-md-6 text-md-end">
                            <p className="mb-1"><strong>Date:</strong> {banDate.toLocaleDateString()}</p>
                            <p className="mb-1"><strong>Expires:</strong> {expirationText}</p>
                        </div>
                    </div>
                </div>

                {banDetails.appeal_status === 'pending' ? (
                    <div className="card bg-warning bg-opacity-10 border-warning p-4 mb-4">
                        <div className="d-flex align-items-center mb-3">
                             <div className="spinner-grow text-warning me-3" role="status" style={{ width: '1.5rem', height: '1.5rem' }}></div>
                             <h5 className="text-warning fw-bold m-0">Appeal Under Review</h5>
                        </div>
                        <p className="text-white-50 mb-0 text-start">
                            Your appeal has been received and is currently being reviewed by our administrative team. 
                            This process typically takes 24-48 hours. You will be notified of the decision via email.
                        </p>
                        <div className="mt-3 text-start bg-dark bg-opacity-50 p-3 rounded">
                            <div className="d-flex justify-content-between mb-1">
                                <small className="text-muted">Your Submission:</small>
                                <small className="text-muted">Ref: #{banDetails.ban_id}</small>
                            </div>
                            <em className="text-white-50">"{banDetails.appeal_text}"</em>
                        </div>
                    </div>
                ) : banDetails.appeal_status === 'denied' ? (
                    <div className="alert alert-secondary mb-4 text-start">
                        <h5 className="fw-bold"><i className="fas fa-times-circle me-2"></i>Appeal Denied</h5>
                        <p className="mb-0">Your appeal was reviewed and denied. This decision is final.</p>
                    </div>
                ) : banDetails.appeal_status === 'approved' ? (
                    <div className="alert alert-success mb-4">
                        <strong>Appeal Approved!</strong> Your account access will be restored shortly. Please log out and log back in.
                    </div>
                ) : (
                    <div className="card bg-transparent border-secondary mb-4">
                        <div className="card-header border-secondary bg-transparent text-start d-flex justify-content-between align-items-center">
                            <h5 className="text-white mb-0">Submit an Appeal</h5>
                            <span className={`badge ${isDeadlinePassed ? 'bg-danger' : 'bg-info'}`}>
                                Deadline: {deadlineDate.toLocaleDateString()}
                            </span>
                        </div>
                        <div className="card-body text-start">
                            {isDeadlinePassed ? (
                                <div className="text-center py-4 text-white-50">
                                    <i className="fas fa-calendar-times fa-3x mb-3"></i>
                                    <p>The deadline to submit an appeal for this violation has passed ({deadlineDate.toLocaleDateString()}).</p>
                                </div>
                            ) : (
                                <>
                                    <p className="text-white-50 small mb-3">
                                        If you believe this suspension is in error, you may submit an appeal. 
                                        Please provide a detailed explanation (50-2000 characters) including any relevant evidence or context.
                                    </p>
                                    <form onSubmit={handleAppealSubmit}>
                                        <div className="mb-3">
                                            <textarea
                                                className="form-control bg-dark text-white border-secondary"
                                                rows="6"
                                                value={appealText}
                                                onChange={(e) => setAppealText(e.target.value)}
                                                placeholder="Explain why your account should be reinstated..."
                                                minLength={50}
                                                maxLength={2000}
                                                required
                                            ></textarea>
                                            <div className="d-flex justify-content-between mt-1">
                                                <small className="text-muted">Minimum 50 characters</small>
                                                <small className={`${appealText.length > 2000 ? 'text-danger' : 'text-muted'}`}>
                                                    {appealText.length} / 2000
                                                </small>
                                            </div>
                                        </div>
                                        {message && (
                                            <div className={`alert ${message.includes('successfully') ? 'alert-success' : 'alert-danger'} py-2 small`}>
                                                {message}
                                            </div>
                                        )}
                                        <div className="d-grid">
                                            <button type="submit" className="btn btn-primary" disabled={submitting}>
                                                {submitting ? 'Submitting Appeal...' : 'Submit Appeal'}
                                            </button>
                                        </div>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <button onClick={handleLogout} className="btn btn-outline-light px-4">
                    <i className="fas fa-sign-out-alt me-2"></i>Sign Out
                </button>
            </div>
        </div>
    );
};

export default BannedPage;
