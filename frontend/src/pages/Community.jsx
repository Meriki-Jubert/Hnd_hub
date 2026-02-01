import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';

const Community = () => {
    const [questions, setQuestions] = useState([]);
    const [sidebarData, setSidebarData] = useState({ trending_topics: [], top_contributors: [] });
    const [showAskModal, setShowAskModal] = useState(false);
    const [newQuestion, setNewQuestion] = useState({ title: '', content: '', topic: 'General' });
    const [loading, setLoading] = useState(true);

    // Get user from local storage
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    // DEBUG: Log user data
    console.log('Community Page - User Data:', user);
    console.log('User ID:', user.id, 'Type:', typeof user.id);
    console.log('User Role:', user.role, 'Type:', typeof user.role);

    const fetchQuestions = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:8000/api/questions/read.php');
            const data = await response.json();
            setQuestions(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching questions:', error);
            setLoading(false);
        }
    }, []);

    const fetchSidebarData = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:8000/api/questions/sidebar_data.php');
            const data = await response.json();
            setSidebarData(data);
        } catch (error) {
            console.error('Error fetching sidebar data:', error);
        }
    }, []);

    useEffect(() => {
        fetchQuestions();
        fetchSidebarData();
    }, [fetchQuestions, fetchSidebarData]);

    const handleAskSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:8000/api/questions/create.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_id: user.id,
                    title: newQuestion.title,
                    content: newQuestion.content,
                    topic: newQuestion.topic,
                    course_id: null
                }),
            });

            if (response.ok) {
                alert('Question posted successfully!');
                setShowAskModal(false);
                setNewQuestion({ title: '', content: '', topic: 'General' });
                fetchQuestions(); // Refresh list
                fetchSidebarData(); // Refresh topics
            } else {
                alert('Failed to post question');
            }
        } catch (error) {
            console.error('Error posting question:', error);
        }
    };

    const handleDeleteQuestion = async (questionId) => {
        if (!confirm('Are you sure you want to delete this question and all its answers?')) return;

        try {
            const response = await fetch('http://localhost:8000/api/questions/delete.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    question_id: questionId,
                    user_id: user.id,
                    user_role: user.role
                }),
            });

            if (response.ok) {
                alert('Question deleted successfully!');
                fetchQuestions();
                fetchSidebarData();
            } else {
                const error = await response.json();
                alert(error.message || 'Failed to delete question');
            }
        } catch (error) {
            console.error('Error deleting question:', error);
        }
    };

    return (
        <Layout role={user.role || 'student'} title="Community Forum" user={user}>
            <div className="row g-4">
                {/* Main Content - Question List */}
                <div className="col-lg-8">
                    <div className="glass-card mb-4 d-flex justify-content-between align-items-center">
                        <h5 className="m-0 fw-bold">Recent Discussions</h5>
                        <button
                            className="glass-btn btn-sm"
                            onClick={() => setShowAskModal(!showAskModal)}
                        >
                            <i className="fas fa-plus me-2"></i>Ask Question
                        </button>
                    </div>

                    {/* Ask Question Form (Collapsible) */}
                    {showAskModal && (
                        <div className="glass-card mb-4 border-primary">
                            <h5 className="fw-bold mb-3">Ask a Question</h5>
                            <form onSubmit={handleAskSubmit}>
                                <div className="mb-3">
                                    <input
                                        type="text"
                                        className="glass-input"
                                        placeholder="What's your question title?"
                                        value={newQuestion.title}
                                        onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="text-white-50 small mb-1">Topic</label>
                                    <select
                                        className="glass-input form-select bg-transparent text-white"
                                        value={newQuestion.topic}
                                        onChange={(e) => setNewQuestion({ ...newQuestion, topic: e.target.value })}
                                    >
                                        <option value="General" className="text-dark">General</option>
                                        <option value="Mathematics" className="text-dark">Mathematics</option>
                                        <option value="Computer Science" className="text-dark">Computer Science</option>
                                        <option value="Engineering" className="text-dark">Engineering</option>
                                        <option value="Business" className="text-dark">Business</option>
                                        <option value="Exam Prep" className="text-dark">Exam Prep</option>
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <textarea
                                        className="glass-input"
                                        rows="4"
                                        placeholder="Describe your question in detail..."
                                        value={newQuestion.content}
                                        onChange={(e) => setNewQuestion({ ...newQuestion, content: e.target.value })}
                                        required
                                    ></textarea>
                                </div>
                                <div className="d-flex justify-content-end gap-2">
                                    <button
                                        type="button"
                                        className="glass-btn-secondary btn-sm"
                                        onClick={() => setShowAskModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="glass-btn btn-sm">
                                        Post Question
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Questions List */}
                    <div className="d-flex flex-column gap-3">
                        {loading ? (
                            <p className="text-white-50 text-center">Loading discussions...</p>
                        ) : questions.length === 0 ? (
                            <p className="text-white-50 text-center">No questions yet. Be the first to ask!</p>
                        ) : (
                            questions.map((q) => (
                                <QuestionCard key={q.id} question={q} user={user} onDeleteQuestion={handleDeleteQuestion} />
                            ))
                        )}
                    </div>
                </div>

                {/* Sidebar - Trending/Tags */}
                <div className="col-lg-4">
                    <div className="glass-card mb-4">
                        <h5 className="fw-bold mb-3">Trending Topics</h5>
                        <div className="d-flex flex-wrap gap-2">
                            {sidebarData.trending_topics.length > 0 ? (
                                sidebarData.trending_topics.map((topic, index) => (
                                    <span key={index} className="badge bg-white bg-opacity-10 text-white border border-white-50 p-2 d-flex align-items-center gap-2">
                                        #{topic.topic}
                                        <span className="badge bg-primary rounded-pill" style={{ fontSize: '0.6rem' }}>{topic.count}</span>
                                    </span>
                                ))
                            ) : (
                                <p className="text-white-50 small">No topics yet.</p>
                            )}
                        </div>
                    </div>

                    <div className="glass-card">
                        <h5 className="fw-bold mb-3">Top Contributors</h5>
                        <div className="d-flex flex-column gap-3">
                            {sidebarData.top_contributors.length > 0 ? (
                                sidebarData.top_contributors.map((contributor) => (
                                    <div key={contributor.id} className="d-flex align-items-center gap-3">
                                        <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white fw-bold" style={{ width: '32px', height: '32px' }}>
                                            {contributor.first_name[0]}{contributor.last_name[0]}
                                        </div>
                                        <div>
                                            <p className="m-0 fw-bold small">{contributor.first_name} {contributor.last_name}</p>
                                            <small className="text-white-50">{contributor.answer_count} answers</small>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-white-50 small">No contributors yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

const QuestionCard = ({ question, user, onDeleteQuestion }) => {
    const [expanded, setExpanded] = useState(false);
    const [answers, setAnswers] = useState([]);
    const [newAnswer, setNewAnswer] = useState('');
    const [loadingAnswers, setLoadingAnswers] = useState(false);

    const toggleExpand = async () => {
        if (!expanded && answers.length === 0) {
            setLoadingAnswers(true);
            try {
                const response = await fetch(`http://localhost:8000/api/answers/read.php?question_id=${question.id}`);
                const data = await response.json();
                setAnswers(data);
            } catch (error) {
                console.error('Error fetching answers:', error);
            }
            setLoadingAnswers(false);
        }
        setExpanded(!expanded);
    };

    const handleAnswerSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:8000/api/answers/create.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    question_id: question.id,
                    user_id: user.id,
                    content: newAnswer
                }),
            });

            if (response.ok) {
                setNewAnswer('');
                // Refresh answers
                const refreshResponse = await fetch(`http://localhost:8000/api/answers/read.php?question_id=${question.id}`);
                const refreshData = await refreshResponse.json();
                setAnswers(refreshData);
            } else {
                alert('Failed to post answer');
            }
        } catch (error) {
            console.error('Error posting answer:', error);
        }
    };

    const handleVote = async (answerId, voteType) => {
        try {
            const response = await fetch('http://localhost:8000/api/answers/vote.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    answer_id: answerId,
                    user_id: user.id,
                    vote_type: voteType
                }),
            });

            if (response.ok) {
                // Refresh answers to show new ranking
                const refreshResponse = await fetch(`http://localhost:8000/api/answers/read.php?question_id=${question.id}`);
                const refreshData = await refreshResponse.json();
                setAnswers(refreshData);
            }
        } catch (error) {
            console.error('Error voting:', error);
        }
    };

    const handleDeleteAnswer = async (answerId) => {
        if (!confirm('Are you sure you want to delete this answer?')) return;

        try {
            const response = await fetch('http://localhost:8000/api/answers/delete.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    answer_id: answerId,
                    user_id: user.id,
                    user_role: user.role
                }),
            });

            if (response.ok) {
                // Refresh answers
                const refreshResponse = await fetch(`http://localhost:8000/api/answers/read.php?question_id=${question.id}`);
                const refreshData = await refreshResponse.json();
                setAnswers(refreshData);
            } else {
                const error = await response.json();
                alert(error.message || 'Failed to delete answer');
            }
        } catch (error) {
            console.error('Error deleting answer:', error);
        }
    };

    // Check permissions (with debugging)
    const canDeleteQuestion = () => {
        const isAdmin = user?.role === 'admin';
        const isOwner = String(question.user_id) === String(user?.id);
        console.log('Delete Question Check:', { isAdmin, isOwner, userRole: user?.role, questionUserId: question.user_id, userId: user?.id });
        return isAdmin || isOwner;
    };

    const canDeleteAnswer = (answerId, answerOwnerId) => {
        const isAdmin = user?.role === 'admin';
        const isQuestionOwner = String(question.user_id) === String(user?.id);
        const isAnswerOwner = String(answerOwnerId) === String(user?.id);
        console.log('Delete Answer Check:', { isAdmin, isQuestionOwner, isAnswerOwner });
        return isAdmin || isQuestionOwner || isAnswerOwner;
    };

    return (
        <div className="glass-card p-3">
            <div className="d-flex gap-3">
                <div className="d-flex flex-column align-items-center text-white-50" style={{ minWidth: '60px' }}>
                    <div className="bg-dark bg-opacity-50 rounded p-2 text-center w-100 mb-2">
                        <span className="d-block fw-bold text-primary">{answers.length || question.answer_count || 0}</span>
                        <small style={{ fontSize: '0.7rem' }}>ANSWERS</small>
                    </div>
                </div>
                <div className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                            <h5 className="fw-bold mb-1">{question.title}</h5>
                            <p className="text-white-50 small mb-2">{question.content}</p>
                        </div>
                        {canDeleteQuestion() && (
                            <button
                                className="btn btn-sm btn-link text-danger p-0 ms-2"
                                onClick={() => onDeleteQuestion(question.id)}
                                title="Delete question"
                            >
                                <i className="fas fa-trash"></i>
                            </button>
                        )}
                    </div>
                    <div className="d-flex align-items-center gap-2 text-white-50 small mb-3">
                        <span className="text-primary">{question.first_name} {question.last_name}</span>
                        <span>•</span>
                        <span>{new Date(question.created_at).toLocaleDateString()}</span>
                        {question.topic && <span className="badge bg-secondary text-white ms-2">{question.topic}</span>}
                        {question.role === 'tutor' && <span className="badge bg-info text-dark ms-2">Tutor</span>}
                    </div>

                    <button className="btn btn-sm btn-outline-light" onClick={toggleExpand}>
                        {expanded ? 'Hide Answers' : 'View Answers & Reply'}
                    </button>

                    {expanded && (
                        <div className="mt-3 pt-3 border-top border-white-50">
                            {loadingAnswers ? (
                                <p className="small text-white-50">Loading answers...</p>
                            ) : (
                                <div className="d-flex flex-column gap-3 mb-3">
                                    {answers.map(ans => (
                                        <div key={ans.id} className="bg-white bg-opacity-10 p-2 rounded d-flex gap-3">
                                            {/* Vote Controls */}
                                            <div className="d-flex flex-column align-items-center justify-content-center px-3 border-end border-white-50 me-3">
                                                <button
                                                    className="btn btn-link text-white p-0 text-decoration-none"
                                                    onClick={() => handleVote(ans.id, 1)}
                                                    title="Upvote"
                                                >
                                                    <i className="fas fa-chevron-up fa-lg"></i>
                                                </button>
                                                <span className="fw-bold my-2 fs-5">{ans.score || 0}</span>
                                                <button
                                                    className="btn btn-link text-white p-0 text-decoration-none"
                                                    onClick={() => handleVote(ans.id, -1)}
                                                    title="Downvote"
                                                >
                                                    <i className="fas fa-chevron-down fa-lg"></i>
                                                </button>
                                            </div>

                                            <div className="flex-grow-1">
                                                <div className="d-flex justify-content-between">
                                                    <span className="fw-bold small text-primary">{ans.first_name} {ans.last_name}</span>
                                                    <div className="d-flex gap-2 align-items-center">
                                                        <small className="text-white-50">{new Date(ans.created_at).toLocaleDateString()}</small>
                                                        {canDeleteAnswer(ans.id, ans.user_id) && (
                                                            <button
                                                                className="btn btn-sm btn-link text-danger p-0"
                                                                onClick={() => handleDeleteAnswer(ans.id)}
                                                                title="Delete answer"
                                                            >
                                                                <i className="fas fa-trash"></i>
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                                <p className="m-0 small">{ans.content}</p>
                                                <div className="d-flex gap-3 mt-1">
                                                    <small className="text-success"><i className="fas fa-thumbs-up me-1"></i>{ans.upvotes || 0}</small>
                                                    <small className="text-danger"><i className="fas fa-thumbs-down me-1"></i>{ans.downvotes || 0}</small>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {answers.length === 0 && <p className="small text-white-50">No answers yet.</p>}
                                </div>
                            )}

                            <form onSubmit={handleAnswerSubmit}>
                                <div className="input-group">
                                    <input
                                        type="text"
                                        className="form-control glass-input"
                                        placeholder="Write a reply..."
                                        value={newAnswer}
                                        onChange={(e) => setNewAnswer(e.target.value)}
                                        required
                                    />
                                    <button className="btn btn-primary" type="submit">Reply</button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Community;
