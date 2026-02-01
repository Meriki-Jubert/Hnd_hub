import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import ResourceUploadModal from '../components/ResourceUploadModal';

const TutorResources = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const fetchResources = async () => {
            try {
                const response = await fetch(`http://localhost:8000/api/tutor/resources.php?tutor_id=${user.id}`);
                const data = await response.json();
                if (Array.isArray(data)) {
                    setResources(data);
                } else {
                    setResources([]);
                }
            } catch (error) {
                console.error('Error fetching resources:', error);
            } finally {
                setLoading(false);
            }
        };

        if (user.id) fetchResources();
    }, [user.id]);

    const initials = user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : 'TR';
    const displayUser = { ...user, name: `${user.first_name} ${user.last_name}`, initials };

    const handleUpload = () => {
        setIsModalOpen(true);
    };

    const fetchResources = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/tutor/resources.php?tutor_id=${user.id}`);
            const data = await response.json();
            if (Array.isArray(data)) {
                setResources(data);
            } else {
                setResources([]);
            }
        } catch (error) {
            console.error('Error fetching resources:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout role="tutor" title="Study Resources" user={displayUser}>
            <div className="glass-card">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="fw-bold m-0">My Uploaded Materials</h5>
                    <button
                        className="glass-btn btn-sm"
                        onClick={handleUpload}
                    >
                        <i className="fas fa-plus me-2"></i>Upload New
                    </button>
                </div>

                <div className="row g-4">
                    {loading ? (
                        <div className="col-12 text-center py-5 text-white-50">Loading resources...</div>
                    ) : resources.length > 0 ? (
                        resources.map((res) => (
                            <div key={res.id} className="col-md-4">
                                <div className="glass-card-strong h-100">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div className="bg-primary bg-opacity-25 p-3 rounded">
                                            <i className="fas fa-file-pdf fa-2x text-primary"></i>
                                        </div>
                                        <span className="badge bg-success rounded-pill">${res.price}</span>
                                    </div>
                                    <h6 className="fw-bold mb-1">{res.title}</h6>
                                    <p className="text-white-50 small mb-3">{res.course_name || 'General Resource'}</p>
                                    <div className="d-flex justify-content-between align-items-center mt-auto">
                                        <small className="text-white-50">
                                            <i className="fas fa-shopping-cart me-1"></i> {res.sales_count} sales
                                        </small>
                                        <div className="d-flex gap-2">
                                            <button className="btn btn-sm btn-outline-light rounded-circle"><i className="fas fa-edit"></i></button>
                                            <button className="btn btn-sm btn-outline-danger rounded-circle"><i className="fas fa-trash"></i></button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-12 text-center py-5">
                            <i className="fas fa-folder-open fa-3x text-white-50 mb-3 d-block"></i>
                            <p className="text-white-50">You haven't uploaded any resources yet.</p>
                            <button className="glass-btn" onClick={handleUpload}>Get Started</button>
                        </div>
                    )}
                </div>
            </div>

            <ResourceUploadModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                tutorId={user.id}
                onUploadSuccess={fetchResources}
            />
        </Layout>
    );
};

export default TutorResources;
