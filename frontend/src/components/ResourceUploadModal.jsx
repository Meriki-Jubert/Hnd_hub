import React, { useState, useEffect } from 'react';

const ResourceUploadModal = ({ isOpen, onClose, tutorId, onUploadSuccess }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        course_code: '',
        price: ''
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);



    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            alert("Please select a file to upload.");
            return;
        }

        setLoading(true);
        const data = new FormData();
        data.append('tutor_id', tutorId);
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('course_code', formData.course_code);
        data.append('price', formData.price);
        data.append('file', file);

        try {
            const response = await fetch('http://localhost:8000/api/resources/upload.php', {
                method: 'POST',
                body: data
            });

            const result = await response.json();
            if (response.ok) {
                alert("Resource uploaded successfully!");
                if (onUploadSuccess) onUploadSuccess();
                onClose();
                // Reset form
                setFormData({ title: '', description: '', course_code: '', price: '' });
                setFile(null);
            } else {
                alert(result.message || "Upload failed.");
            }
        } catch (error) {
            console.error('Error uploading resource:', error);
            alert("An error occurred during upload.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay d-flex align-items-center justify-content-center" style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(8px)',
            zIndex: 9999
        }}>
            <div className="glass-card p-4 border-primary" style={{ maxWidth: '600px', width: '90%' }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold m-0 text-white">Upload Study Material</h5>
                    <button className="btn-close btn-close-white" onClick={onClose}></button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                        <div className="col-md-6">
                            <label className="text-white-50 small mb-1">Resource Title</label>
                            <input
                                type="text"
                                className="glass-input"
                                placeholder="e.g. Advanced Calculus Notes"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                            />
                        </div>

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

                        <div className="col-md-4">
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

                        <div className="col-md-8">
                            <label className="text-white-50 small mb-1">File (PDF, DOC, PPT, ZIP)</label>
                            <input
                                type="file"
                                className="glass-input"
                                onChange={(e) => setFile(e.target.files[0])}
                                required
                            />
                        </div>

                        <div className="col-12">
                            <label className="text-white-50 small mb-1">Description</label>
                            <textarea
                                className="glass-input"
                                rows="3"
                                placeholder="What's inside this resource?"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            ></textarea>
                        </div>

                        <div className="col-12 d-flex justify-content-end gap-2 mt-4">
                            <button type="button" className="glass-btn-secondary btn-sm" onClick={onClose}>
                                Cancel
                            </button>
                            <button type="submit" className="glass-btn btn-sm" disabled={loading}>
                                {loading ? (
                                    <><span className="spinner-border spinner-border-sm me-2"></span>Uploading...</>
                                ) : (
                                    <><i className="fas fa-cloud-upload-alt me-2"></i>Upload Resource</>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ResourceUploadModal;
