import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API_BASE_URL from '@/config';

const Signup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'student'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (response.ok) {
                alert('Account created successfully! Please login.');
                navigate('/login');
            } else {
                alert(data.message || 'Registration failed');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    };

    return (
        <div className="container-fluid d-flex align-items-center justify-content-center py-5" style={{ minHeight: '100vh' }}>
            <div className="glass-card p-5" style={{ maxWidth: '500px', width: '100%' }}>
                <div className="text-center mb-5">
                    <h2 className="fw-bold">Create Account</h2>
                    <p className="text-white-50">Join HND Hub today</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="form-label text-white-50">Full Name</label>
                        <div className="position-relative">
                            <i className="fas fa-user position-absolute top-50 start-0 translate-middle-y ms-3 text-white-50"></i>
                            <input
                                type="text"
                                className="glass-input ps-5"
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                    </div>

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
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="form-label text-white-50">I am a...</label>
                        <div className="d-flex gap-3">
                            <div className="flex-grow-1">
                                <input
                                    type="radio"
                                    className="btn-check"
                                    name="role"
                                    id="role-student"
                                    checked={formData.role === 'student'}
                                    onChange={() => setFormData({ ...formData, role: 'student' })}
                                />
                                <label className={`btn w-100 ${formData.role === 'student' ? 'glass-btn' : 'glass-btn-secondary'}`} htmlFor="role-student">
                                    Student
                                </label>
                            </div>
                            <div className="flex-grow-1">
                                <input
                                    type="radio"
                                    className="btn-check"
                                    name="role"
                                    id="role-tutor"
                                    checked={formData.role === 'tutor'}
                                    onChange={() => setFormData({ ...formData, role: 'tutor' })}
                                />
                                <label className={`btn w-100 ${formData.role === 'tutor' ? 'glass-btn' : 'glass-btn-secondary'}`} htmlFor="role-tutor">
                                    Tutor
                                </label>
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="glass-btn w-100 mb-4">
                        Create Account
                    </button>

                    <div className="text-center">
                        <p className="text-white-50 m-0">
                            Already have an account? <Link to="/login" className="text-primary fw-bold text-decoration-none">Sign In</Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Signup;
