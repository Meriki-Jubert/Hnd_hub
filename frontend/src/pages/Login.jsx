import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API_BASE_URL from '@/config';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                // Check if user is banned
                if (data.user.is_banned == 1) {
                    localStorage.setItem('user', JSON.stringify(data.user));
                    if (data.token) {
                        localStorage.setItem('token', data.token);
                    }
                    window.location.href = '/banned';
                    return;
                }

                localStorage.setItem('user', JSON.stringify(data.user));
                if (data.token) {
                    localStorage.setItem('token', data.token);
                }

                // Check if password reset is required
                if (data.user.password_reset_required == 1) {
                    navigate('/change-password', { state: { tempPassword: formData.password } });
                    return;
                }

                if (data.user.role === 'student') navigate('/student');
                else if (data.user.role === 'tutor') navigate('/tutor');
                else if (data.user.role === 'admin') navigate('/admin');
                else navigate('/student');
            } else {
                alert(data.message || 'Login failed');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    };

    return (
        <div className="container-fluid d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
            <div className="glass-card p-5" style={{ maxWidth: '450px', width: '100%' }}>
                <div className="text-center mb-5">
                    <i className="fas fa-graduation-cap fa-3x text-primary mb-3"></i>
                    <h2 className="fw-bold">Welcome Back</h2>
                    <p className="text-white-50">Enter your credentials to access your account</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="form-label text-white-50">Email Address</label>
                        <div className="position-relative">
                            <i className="fas fa-envelope position-absolute top-50 start-0 translate-middle-y ms-3 text-white-50"></i>
                            <input
                                type="email"
                                className="glass-input ps-5"
                                placeholder="name@example.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="form-label text-white-50">Password</label>
                        <div className="position-relative">
                            <i className="fas fa-lock position-absolute top-50 start-0 translate-middle-y ms-3 text-white-50"></i>
                            <input
                                type="password"
                                className="glass-input ps-5"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div className="form-check">
                            <input className="form-check-input bg-transparent border-white-50" type="checkbox" id="remember" />
                            <label className="form-check-label text-white-50 small" htmlFor="remember">Remember me</label>
                        </div>
                        <Link to="/forgot-password" data-testid="forgot-password-link" className="text-primary text-decoration-none small">Forgot Password?</Link>
                    </div>

                    <button type="submit" className="glass-btn w-100 mb-4">
                        Sign In <i className="fas fa-arrow-right ms-2"></i>
                    </button>

                    <div className="text-center">
                        <p className="text-white-50 m-0">
                            Don't have an account? <Link to="/signup" className="text-primary fw-bold text-decoration-none">Sign Up</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
