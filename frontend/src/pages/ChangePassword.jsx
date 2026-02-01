import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const ChangePassword = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState({
        newPassword: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const tempPassword = location.state?.tempPassword || '';

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        if (!tempPassword) {
            navigate('/login');
        }
    }, [tempPassword, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.newPassword !== formData.confirmPassword) {
            setError('New passwords do not match');
            return;
        }

        if (formData.newPassword.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        try {
            const response = await fetch('http://localhost:8000/api/auth/change_password.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user.id,
                    old_password: tempPassword,
                    new_password: formData.newPassword
                }),
            });

            const data = await response.json();

            if (response.ok) {
                // Update user in localStorage
                const updatedUser = { ...user, password_reset_required: 0 };
                localStorage.setItem('user', JSON.stringify(updatedUser));

                alert('Password changed successfully!');

                // Redirect to dashboard
                if (user.role === 'student') navigate('/student');
                else if (user.role === 'tutor') navigate('/tutor');
                else if (user.role === 'admin') navigate('/admin');
                else navigate('/student');
            } else {
                setError(data.message || 'Failed to change password');
            }
        } catch (error) {
            console.error('Error:', error);
            setError('An error occurred. Please try again.');
        }
    };

    return (
        <div className="container-fluid d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
            <div className="glass-card p-5" style={{ maxWidth: '500px', width: '100%' }}>
                <div className="text-center mb-4">
                    <i className="fas fa-key fa-3x text-warning mb-3"></i>
                    <h2 className="fw-bold">Change Password Required</h2>
                    <p className="text-white-50">Your password has been reset. Please create a new password to continue.</p>
                </div>

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="form-label text-white-50">New Password</label>
                        <div className="position-relative">
                            <i className="fas fa-key position-absolute top-50 start-0 translate-middle-y ms-3 text-white-50"></i>
                            <input
                                type="password"
                                className="glass-input ps-5"
                                placeholder="Enter new password (min 6 characters)"
                                value={formData.newPassword}
                                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="form-label text-white-50">Confirm New Password</label>
                        <div className="position-relative">
                            <i className="fas fa-check position-absolute top-50 start-0 translate-middle-y ms-3 text-white-50"></i>
                            <input
                                type="password"
                                className="glass-input ps-5"
                                placeholder="Confirm new password"
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="glass-btn w-100 py-3">
                        <i className="fas fa-shield-alt me-2"></i>Change Password
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;
