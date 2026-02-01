import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';

const PastQuestions = () => {
    const [questions, setQuestions] = useState([]);
    // const [filteredQuestions, setFilteredQuestions] = useState([]); // Removed in favor of useMemo
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [newQuestion, setNewQuestion] = useState({
        document_name: '',
        course_code: '',
        exam_year: '',
        exam_type: 'CA',
        file: null,
        answer_sheet: null
    });
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const filteredQuestions = React.useMemo(() => {
        let filtered = questions;

        if (filterType !== 'All') {
            filtered = filtered.filter(q => q.exam_type === filterType);
        }

        if (searchTerm) {
            filtered = filtered.filter(q =>
                (q.document_name && q.document_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                q.course_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                q.exam_year.includes(searchTerm)
            );
        }

        return filtered;
    }, [questions, filterType, searchTerm]);

    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const response = await fetch('http://localhost:8000/api/past_questions/read.php');
                const data = await response.json();
                setQuestions(data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching past questions:', error);
                setLoading(false);
            }
        };

        fetchQuestions();
    }, []);

    /* Removed useEffect causing setState warning
    const filterQuestions = useCallback(() => { ... });
    useEffect(() => { ... }, [filterQuestions]);
    */

    const handleFileChange = (e, type) => {
        const file = e.target.files[0];
        if (type === 'file' && file && !newQuestion.document_name) {
            // Auto-fill document_name from filename (without extension)
            const fileName = file.name;
            const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;
            setNewQuestion({ ...newQuestion, file, document_name: nameWithoutExt });
        } else {
            setNewQuestion({ ...newQuestion, [type]: file });
        }
    };

    const handleUploadSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('uploader_id', user.id);
        formData.append('document_name', newQuestion.document_name);
        formData.append('course_code', newQuestion.course_code);
        formData.append('exam_year', newQuestion.exam_year);
        formData.append('exam_type', newQuestion.exam_type);
        formData.append('file', newQuestion.file);
        if (newQuestion.answer_sheet) {
            formData.append('answer_sheet', newQuestion.answer_sheet);
        }

        try {
            const response = await fetch('http://localhost:8000/api/past_questions/upload.php', {
                method: 'POST',
                body: formData,
            });

            if (response.ok) {
                alert('Past question uploaded! Waiting for admin verification.');
                setShowUploadModal(false);
                setNewQuestion({ document_name: '', course_code: '', exam_year: '', exam_type: 'CA', file: null, answer_sheet: null });
            } else {
                alert('Failed to upload past question');
            }
        } catch (error) {
            console.error('Error uploading:', error);
        }
    };

    return (
        <Layout role={user.role || 'student'} title="Past Questions" user={user} onSearch={setSearchTerm}>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold text-white">Past Questions</h2>
                <button
                    className="glass-btn"
                    onClick={() => setShowUploadModal(!showUploadModal)}
                >
                    <i className="fas fa-upload me-2"></i>Upload Past Question
                </button>
            </div>

            {/* Filter ONLY (Search moved to topbar) */}
            <div className="glass-card mb-4">
                <div className="row g-3">
                    <div className="col-md-12">
                        <select
                            className="glass-input form-select bg-transparent text-white"
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                        >
                            <option value="All" className="text-dark">All Types</option>
                            <option value="CA" className="text-dark">CA</option>
                            <option value="Semester" className="text-dark">Semester</option>
                            <option value="HND" className="text-dark">HND</option>
                            <option value="Other" className="text-dark">Other</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Upload Form */}
            {showUploadModal && (
                <div className="glass-card mb-4 border-primary">
                    <h5 className="fw-bold mb-3">Upload Past Question</h5>
                    <form onSubmit={handleUploadSubmit}>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="text-white-50 small mb-1">Document Name</label>
                                <input
                                    type="text"
                                    className="glass-input"
                                    placeholder="e.g. Advanced Calculus Final 2023"
                                    value={newQuestion.document_name}
                                    onChange={(e) => setNewQuestion({ ...newQuestion, document_name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="col-md-6">
                                <label className="text-white-50 small mb-1">Course Code</label>
                                <input
                                    type="text"
                                    className="glass-input"
                                    placeholder="e.g. CSC101"
                                    value={newQuestion.course_code}
                                    onChange={(e) => setNewQuestion({ ...newQuestion, course_code: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="col-md-4">
                                <label className="text-white-50 small mb-1">Exam Year</label>
                                <input
                                    type="text"
                                    className="glass-input"
                                    placeholder="e.g. 2023"
                                    value={newQuestion.exam_year}
                                    onChange={(e) => setNewQuestion({ ...newQuestion, exam_year: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="col-md-4">
                                <label className="text-white-50 small mb-1">Exam Type</label>
                                <select
                                    className="glass-input form-select bg-transparent text-white"
                                    value={newQuestion.exam_type}
                                    onChange={(e) => setNewQuestion({ ...newQuestion, exam_type: e.target.value })}
                                >
                                    <option value="CA" className="text-dark">CA</option>
                                    <option value="Semester" className="text-dark">Semester Exam</option>
                                    <option value="HND" className="text-dark">HND Past Question</option>
                                    <option value="Other" className="text-dark">Other</option>
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="text-white-50 small mb-1">Question Paper (PDF)</label>
                                <input
                                    type="file"
                                    className="glass-input"
                                    onChange={(e) => handleFileChange(e, 'file')}
                                    required
                                />
                            </div>
                            <div className="col-md-12">
                                <label className="text-white-50 small mb-1">Answer Sheet (Optional)</label>
                                <input
                                    type="file"
                                    className="glass-input"
                                    onChange={(e) => handleFileChange(e, 'answer_sheet')}
                                />
                            </div>
                            <div className="col-12 d-flex justify-content-end gap-2">
                                <button type="button" className="glass-btn-secondary btn-sm" onClick={() => setShowUploadModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="glass-btn btn-sm">
                                    Upload
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            {/* Questions List */}
            <div className="row g-4">
                {loading ? (
                    <p className="text-white-50 text-center">Loading past questions...</p>
                ) : filteredQuestions.length === 0 ? (
                    <div className="col-12 text-center py-5">
                        <div className="glass-card d-inline-block p-5">
                            <i className="fas fa-file-alt fa-3x text-white-50 mb-3"></i>
                            <p className="text-white-50 m-0">
                                {searchTerm || filterType !== 'All' ? 'No past questions match your search.' : 'No verified past questions yet.'}
                            </p>
                        </div>
                    </div>
                ) : (
                    filteredQuestions.map((q) => (
                        <div key={q.id} className="col-md-6 col-lg-4">
                            <div className="glass-card d-flex flex-column" style={{ minHeight: '280px' }}>
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div className="bg-primary bg-opacity-25 p-3 rounded">
                                        <i className="fas fa-file-pdf fa-2x text-primary"></i>
                                    </div>
                                    <span className="badge bg-success">{q.exam_type}</span>
                                </div>
                                <h5 className="fw-bold mb-2">{q.document_name || q.course_code}</h5>
                                <p className="text-white-50 small mb-1">
                                    <i className="fas fa-book me-2"></i>{q.course_code}
                                </p>
                                <p className="text-white-50 small mb-3">
                                    <i className="fas fa-calendar me-2"></i>{q.exam_year}
                                </p>
                                <div className="d-flex gap-2 mt-auto mb-3">
                                    <button
                                        className="btn btn-sm btn-outline-light flex-grow-1"
                                        onClick={() => window.open(`http://localhost:8000/${q.file_url}`, '_blank')}
                                    >
                                        <i className="fas fa-eye me-2"></i>View Question
                                    </button>
                                    {q.answer_sheet_url && (
                                        <button
                                            className="btn btn-sm btn-outline-success flex-grow-1"
                                            onClick={() => window.open(`http://localhost:8000/${q.answer_sheet_url}`, '_blank')}
                                        >
                                            <i className="fas fa-eye me-2"></i>View Answer
                                        </button>
                                    )}
                                </div>
                                <div className="pt-3 border-top border-white-50">
                                    <small className="text-white-50">
                                        Uploaded by {q.first_name} {q.last_name}
                                    </small>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </Layout>
    );
};

export default PastQuestions;
