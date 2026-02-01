import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';

const AdminPastQuestions = () => {
    const [questions, setQuestions] = useState([]);
    const [filteredQuestions, setFilteredQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [editModal, setEditModal] = useState({ show: false, question: null });

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        fetchAllQuestions();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            filterQuestions();
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm, filterStatus, questions]);

    const fetchAllQuestions = async () => {
        try {
            const response = await fetch('http://localhost:8000/api/past_questions/all.php');
            const data = await response.json();
            setQuestions(data);
            setFilteredQuestions(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching questions:', error);
            setLoading(false);
        }
    };

    const filterQuestions = () => {
        let filtered = questions;

        if (filterStatus === 'Verified') {
            filtered = filtered.filter(q => q.is_verified == 1);
        } else if (filterStatus === 'Unverified') {
            filtered = filtered.filter(q => q.is_verified == 0);
        }

        if (searchTerm) {
            filtered = filtered.filter(q =>
                (q.document_name && q.document_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                q.course_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                q.exam_year.includes(searchTerm)
            );
        }

        setFilteredQuestions(filtered);
    };

    const handleVerify = async (id) => {
        if (!confirm('Verify this past question?')) return;

        try {
            const response = await fetch('http://localhost:8000/api/past_questions/verify.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id }),
            });

            if (response.ok) {
                alert('Verified successfully!');
                fetchAllQuestions();
            } else {
                alert('Verification failed.');
            }
        } catch (error) {
            console.error('Error verifying:', error);
        }
    };

    const handleReject = async (id) => {
        if (!confirm('Delete/reject this past question? This cannot be undone.')) return;

        try {
            const response = await fetch('http://localhost:8000/api/past_questions/delete.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id }),
            });

            if (response.ok) {
                alert('Deleted successfully!');
                fetchAllQuestions();
            } else {
                alert('Deletion failed.');
            }
        } catch (error) {
            console.error('Error deleting:', error);
        }
    };

    return (
        <Layout role="admin" title="Manage Past Questions" user={user} onSearch={setSearchTerm}>
            <div className="mb-4">
                <h2 className="fw-bold text-white">Manage Past Questions</h2>
                <p className="text-white-50 small">View, verify, edit, and manage all past questions</p>
            </div>

            {/* Filter ONLY (Search moved to topbar) */}
            <div className="glass-card mb-4">
                <div className="row g-3">
                    <div className="col-md-12">
                        <select
                            className="glass-input form-select bg-transparent text-white"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="All" className="text-dark">All Status</option>
                            <option value="Verified" className="text-dark">Verified</option>
                            <option value="Unverified" className="text-dark">Unverified</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="row g-4 mb-4">
                <div className="col-md-3">
                    <div className="glass-card">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-primary bg-opacity-25 p-3 rounded">
                                <i className="fas fa-file-alt fa-2x text-primary"></i>
                            </div>
                            <div>
                                <p className="text-white-50 small m-0">Total Questions</p>
                                <h4 className="fw-bold m-0">{questions.length}</h4>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="glass-card">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-success bg-opacity-25 p-3 rounded">
                                <i className="fas fa-check-circle fa-2x text-success"></i>
                            </div>
                            <div>
                                <p className="text-white-50 small m-0">Verified</p>
                                <h4 className="fw-bold m-0 text-success">{questions.filter(q => q.is_verified == 1).length}</h4>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="glass-card">
                        <div className="d-flex align-items-center gap-3">
                            <div className="bg-warning bg-opacity-25 p-3 rounded">
                                <i className="fas fa-clock fa-2x text-warning"></i>
                            </div>
                            <div>
                                <p className="text-white-50 small m-0">Pending</p>
                                <h4 className="fw-bold m-0 text-warning">{questions.filter(q => q.is_verified == 0).length}</h4>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Questions Grid */}
            <div className="row g-4">
                {loading ? (
                    <p className="text-white-50 text-center">Loading...</p>
                ) : filteredQuestions.length === 0 ? (
                    <div className="col-12 text-center py-5">
                        <div className="glass-card d-inline-block p-5">
                            <i className="fas fa-search fa-3x text-white-50 mb-3"></i>
                            <p className="text-white-50 m-0">No past questions match your search.</p>
                        </div>
                    </div>
                ) : (
                    filteredQuestions.map((q) => (
                        <div key={q.id} className="col-md-6 col-lg-4">
                            <div className={`glass-card d-flex flex-column ${q.is_verified == 0 ? 'border border-warning' : ''}`} style={{ minHeight: '320px' }}>
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div className={`${q.is_verified == 0 ? 'bg-warning' : 'bg-primary'} bg-opacity-25 p-3 rounded`}>
                                        <i className={`fas fa-file-pdf fa-2x ${q.is_verified == 0 ? 'text-warning' : 'text-primary'}`}></i>
                                    </div>
                                    <div className="d-flex gap-1">
                                        <span className="badge bg-secondary">{q.exam_type}</span>
                                        <span className={`badge ${q.is_verified == 1 ? 'bg-success' : 'bg-warning text-dark'}`}>
                                            {q.is_verified == 1 ? 'Verified' : 'Pending'}
                                        </span>
                                    </div>
                                </div>

                                <h5 className="fw-bold mb-2">{q.document_name || q.course_code}</h5>
                                <p className="text-white-50 small mb-1">
                                    <i className="fas fa-calendar me-2"></i>{q.exam_year}
                                </p>
                                <p className="text-white-50 small mb-3">
                                    <i className="fas fa-user me-2"></i>By: {q.first_name} {q.last_name}
                                </p>

                                {/* Download Buttons (Admin Only) */}
                                <div className="d-flex gap-2 mb-3">
                                    <a
                                        href={`http://localhost:8000/${q.file_url}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-sm btn-outline-light flex-grow-1"
                                        download
                                    >
                                        <i className="fas fa-download me-2"></i>Question
                                    </a>
                                    {q.answer_sheet_url && (
                                        <a
                                            href={`http://localhost:8000/${q.answer_sheet_url}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-sm btn-outline-success flex-grow-1"
                                            download
                                        >
                                            <i className="fas fa-download me-2"></i>Answer
                                        </a>
                                    )}
                                </div>

                                {/* Action Buttons */}
                                <div className="mt-auto pt-3 border-top border-white-50">
                                    <div className="d-flex gap-2">
                                        {q.is_verified == 0 && (
                                            <button
                                                className="btn btn-sm btn-success flex-grow-1"
                                                onClick={() => handleVerify(q.id)}
                                            >
                                                <i className="fas fa-check me-2"></i>Verify
                                            </button>
                                        )}
                                        <button
                                            className="btn btn-sm btn-danger flex-grow-1"
                                            onClick={() => handleReject(q.id)}
                                        >
                                            <i className="fas fa-trash me-2"></i>{q.is_verified == 0 ? 'Reject' : 'Delete'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </Layout>
    );
};

export default AdminPastQuestions;
