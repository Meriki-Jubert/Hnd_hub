import React, { useState } from 'react';

const ReportModal = ({ isOpen, onClose, reportedUserId, reportedUserName, sessionId = null }) => {
    const [reasonCategory, setReasonCategory] = useState('Fraud');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [isAnonymous, setIsAnonymous] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        const user = JSON.parse(localStorage.getItem('user') || '{}');

        try {
            const formData = new FormData();
            if (!isAnonymous) formData.append('reporter_id', user.id);
            formData.append('reported_user_id', reportedUserId);
            formData.append('reason_category', reasonCategory);
            formData.append('description', description);
            if (sessionId) formData.append('session_id', sessionId);
            
            evidenceFiles.forEach((file) => {
                formData.append('evidence[]', file);
            });

            const response = await fetch('http://localhost:8000/api/user/report.php', {
                method: 'POST',
                body: formData // No Content-Type header needed for FormData
            });

            const data = await response.json();
            if (response.ok) {
                alert('Report submitted successfully.');
                onClose();
            } else {
                alert(data.message || 'Failed to submit report.');
            }
        } catch (error) {
            console.error('Error reporting user:', error);
            alert('Error submitting report.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content glass-card border-0">
                    <div className="modal-header border-0">
                        <h5 className="modal-title text-white">Report User: {reportedUserName}</h5>
                        <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>
                    <div className="modal-body">
                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <label className="form-label text-white-50">Reason</label>
                                <select 
                                    className="form-select bg-transparent text-white glass-input"
                                    value={reasonCategory}
                                    onChange={(e) => setReasonCategory(e.target.value)}
                                >
                                    <option className="text-dark" value="Fraud">Fraud</option>
                                    <option className="text-dark" value="Harassment">Harassment</option>
                                    <option className="text-dark" value="Spam">Spam</option>
                                    <option className="text-dark" value="Inappropriate Content">Inappropriate Content</option>
                                    <option className="text-dark" value="Other">Other</option>
                                </select>
                            </div>
                            <div className="mb-3">
                                <label className="form-label text-white-50">Description</label>
                                <textarea 
                                    className="form-control bg-transparent text-white glass-input"
                                    rows="3"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    required
                                ></textarea>
                            </div>
                            <div className="mb-3">
                                <label className="form-label text-white-50">Evidence (Screenshots/Files)</label>
                                <input 
                                    type="file" 
                                    className="form-control bg-transparent text-white glass-input"
                                    multiple
                                    onChange={handleFileChange}
                                />
                            </div>
                            <div className="mb-3 form-check">
                                <input 
                                    type="checkbox" 
                                    className="form-check-input" 
                                    id="anonymousCheck"
                                    checked={isAnonymous}
                                    onChange={(e) => setIsAnonymous(e.target.checked)}
                                />
                                <label className="form-check-label text-white-50" htmlFor="anonymousCheck">Report Anonymously</label>
                            </div>
                            <div className="d-flex justify-content-end gap-2">
                                <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                                <button type="submit" className="btn btn-danger" disabled={loading}>
                                    {loading ? 'Submitting...' : 'Submit Report'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportModal;
