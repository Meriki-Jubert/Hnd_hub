import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Email, 2: Code, 3: New Password
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [passwords, setPasswords] = useState({
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const handleRequestCode = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await fetch('http://localhost:8000/api/auth/forgot_password.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const data = await response.json();
            if (response.ok) {
                setMessage(data.message);
                setStep(2);
            } else {
                setError(data.message);
            }
        } catch (error) {
            console.error(error);
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await fetch('http://localhost:8000/api/auth/verify_reset_code.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code }),
            });
            const data = await response.json();
            if (response.ok) {
                setStep(3);
            } else {
                setError(data.message);
            }
        } catch (error) {
            console.error(error);
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (passwords.newPassword.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const response = await fetch('http://localhost:8000/api/auth/reset_password_with_code.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email,
                    code,
                    password: passwords.newPassword
                }),
            });
            const data = await response.json();
            if (response.ok) {
                alert('Password reset successfully! You can now log in.');
                navigate('/login');
            } else {
                setError(data.message);
            }
        } catch (error) {
            console.error(error);
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
            <div className="glass-card p-5" style={{ maxWidth: '500px', width: '100%' }}>
                <div className="text-center mb-4">
                    <i className={`fas ${step === 1 ? 'fa-envelope' : step === 2 ? 'fa-shield-alt' : 'fa-key'} fa-3x text-warning mb-3`}></i>
                    <h2 className="fw-bold">
                        {step === 1 ? 'Forgot Password' : step === 2 ? 'Verify Code' : 'New Password'}
                    </h2>
                    <p className="text-white-50">
                        {step === 1 ? "Enter your email to receive a reset code." :
                            step === 2 ? `Enter the 6-digit code sent to ${email}` :
                                "Create a strong new password for your account."}
                    </p>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}
                {message && step === 2 && <div className="alert alert-success">{message}</div>}

                {step === 1 && (
                    <form onSubmit={handleRequestCode}>
                        <div className="mb-4">
                            <label className="form-label text-white-50">Email Address</label>
                            <div className="position-relative">
                                <i className="fas fa-envelope position-absolute top-50 start-0 translate-middle-y ms-3 text-white-50"></i>
                                <input
                                    type="email"
                                    className="glass-input ps-5"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <button type="submit" className="glass-btn w-100 py-3" disabled={loading}>
                            {loading ? 'Sending...' : 'Send Reset Code'}
                        </button>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={handleVerifyCode}>
                        <div className="mb-4">
                            <label className="form-label text-white-50">Reset Code</label>
                            <div className="position-relative">
                                <i className="fas fa-lock position-absolute top-50 start-0 translate-middle-y ms-3 text-white-50"></i>
                                <input
                                    type="text"
                                    className="glass-input ps-5"
                                    placeholder="6-digit code"
                                    maxLength="6"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                                    required
                                />
                            </div>
                        </div>
                        <button type="submit" className="glass-btn w-100 py-3" disabled={loading}>
                            {loading ? 'Verifying...' : 'Verify Code'}
                        </button>
                        <div className="text-center mt-3">
                            <button type="button" className="btn btn-link text-white-50 text-decoration-none" onClick={() => setStep(1)}>
                                <i className="fas fa-arrow-left me-2"></i>Back to Email
                            </button>
                        </div>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={handleResetPassword}>
                        <div className="mb-4">
                            <label className="form-label text-white-50">New Password</label>
                            <div className="position-relative">
                                <i className="fas fa-key position-absolute top-50 start-0 translate-middle-y ms-3 text-white-50"></i>
                                <input
                                    type="password"
                                    className="glass-input ps-5"
                                    placeholder="Min 6 characters"
                                    value={passwords.newPassword}
                                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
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
                                    placeholder="Repeat new password"
                                    value={passwords.confirmPassword}
                                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                        <button type="submit" className="glass-btn w-100 py-3" disabled={loading}>
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                )}

                <div className="text-center mt-4">
                    <Link to="/login" className="text-white-50 text-decoration-none small">
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
