import React, { useState } from 'react';

const CreateSessionModal = ({ isOpen, onClose, userId, role, onSuccess }) => {
    const [formData, setFormData] = useState({
        course_code: '',
        topic: '',
        session_date: '',
        start_time: '',
        end_time: '',
        price: ''
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8000/api/sessions/create.php', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...formData,
                    user_id: userId,
                    role: role,
                    is_public: 1
                })
            });

            const result = await response.json();
            if (response.ok) {
                alert(role === 'tutor' ? "Session offer posted!" : "Session request posted!");
                if (onSuccess) onSuccess();
                onClose();
                setFormData({ course_code: '', topic: '', session_date: '', start_time: '', end_time: '', price: '' });
            } else {
                alert(result.message || "Failed to create session.");
            }
        } catch (error) {
            console.error('Error creating session:', error);
            alert("An error occurred.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay d-flex align-items-center justify-content-center" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', zIndex: 9999
        }}>
            <div className="glass-card p-4 border-primary" style={{ maxWidth: '600px', width: '90%' }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold m-0 text-white">{role === 'tutor' ? 'Post Session Offer' : 'Request a Session'}</h5>
                    <button className="btn-close btn-close-white" onClick={onClose}></button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                        <div className="col-md-6">
                            <label className="text-white-50 small mb-1">Course Code</label>
                            <input
                                type="text"
                                className="glass-input"
                                placeholder="e.g. MTH 101"
                                value={formData.course_code}
                                onChange={(e) => setFormData({ ...formData, course_code: e.target.value })}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="text-white-50 small mb-1">Topic</label>
                            <input
                                type="text"
                                className="glass-input"
                                placeholder="e.g. Integration by Parts"
                                value={formData.topic}
                                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                                required
                            />
                        </div>

                        <div className="col-md-4">
                            <label className="text-white-50 small mb-1">Date</label>
                            <input
                                type="date"
                                className="glass-input"
                                value={formData.session_date}
                                onChange={(e) => setFormData({ ...formData, session_date: e.target.value })}
                                required
                            />
                        </div>

                        <div className="col-md-4">
                            <label className="text-white-50 small mb-1">Start Time</label>
                            <input
                                type="time"
                                className="glass-input"
                                value={formData.start_time}
                                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                                required
                            />
                        </div>

                        <div className="col-md-4">
                            <label className="text-white-50 small mb-1">End Time</label>
                            <input
                                type="time"
                                className="glass-input"
                                value={formData.end_time}
                                onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                                required
                            />
                        </div>

                        <div className="col-12">
                            <label className="text-white-50 small mb-1">Price ($)</label>
                            <input
                                type="number"
                                step="0.01"
                                className="glass-input"
                                placeholder="0.00"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                required
                            />
                        </div>

                        <div className="col-12 d-flex justify-content-end gap-2 mt-4">
                            <button type="button" className="glass-btn-secondary btn-sm" onClick={onClose}>
                                Cancel
                            </button>
                            <button type="submit" className="glass-btn btn-sm" disabled={loading}>
                                {loading ? 'Processing...' : (role === 'tutor' ? 'Post Offer' : 'Post Request')}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateSessionModal;
