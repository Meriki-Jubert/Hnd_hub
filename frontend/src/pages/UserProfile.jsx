import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';

const UserProfile = () => {
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        phone_number: '',
        bio: '',
        hourly_rate: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        // Fetch fresh user data from DB
        const fetchProfile = async () => {
            if (!user.id) return;
            try {
                const response = await fetch(`http://localhost:8000/api/user/get_profile.php?user_id=${user.id}`);
                const data = await response.json();
                if (response.ok) {
                    setFormData({
                        first_name: data.first_name || '',
                        last_name: data.last_name || '',
                        phone_number: data.phone_number || '',
                        bio: data.bio || '',
                        hourly_rate: data.hourly_rate || ''
                    });
                    // Update local user state if needed, or just form data
                    // setUser(prev => ({ ...prev, ...data })); // Optional: update display user immediately
                }
            } catch (error) {
                console.error('Error fetching profile:', error);
            }
        };

        fetchProfile();
    }, [user.id]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const response = await fetch('http://localhost:8000/api/user/update_profile.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user.id,
                    ...formData
                })
            });

            const result = await response.json();

            if (response.ok) {
                setMessage({ type: 'success', text: 'Profile updated successfully!' });
                // Update local storage with new user data
                const updatedUser = { ...user, ...result.user };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                setUser(updatedUser);
            } else {
                setMessage({ type: 'error', text: result.message || 'Failed to update profile.' });
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            setMessage({ type: 'error', text: 'An error occurred. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const initials = user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : 'ME';
    const displayUser = { ...user, name: `${user.first_name} ${user.last_name}`, initials };

    return (
        <Layout role={user.role} title="My Profile" user={displayUser}>
            <div className="row justify-content-center">
                <div className="col-lg-8">
                    <div className="glass-card">
                        <div className="text-center mb-5">
                            <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white fw-bold fs-1 mx-auto mb-3" style={{ width: '100px', height: '100px' }}>
                                {initials}
                            </div>
                            <h4 className="fw-bold">{user.first_name} {user.last_name}</h4>
                            <p className="text-white-50 text-capitalize">{user.role}</p>
                        </div>

                        {message.text && (
                            <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'} mb-4`}>
                                {message.text}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label text-white-50">First Name</label>
                                    <input
                                        type="text"
                                        className="form-control bg-dark text-white border-secondary"
                                        name="first_name"
                                        value={formData.first_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label text-white-50">Last Name</label>
                                    <input
                                        type="text"
                                        className="form-control bg-dark text-white border-secondary"
                                        name="last_name"
                                        value={formData.last_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="col-md-12">
                                    <label className="form-label text-white-50">Phone Number (For Transactions)</label>
                                    <input
                                        type="tel"
                                        className="form-control bg-dark text-white border-secondary"
                                        name="phone_number"
                                        value={formData.phone_number}
                                        onChange={handleChange}
                                        placeholder="e.g. 6XXXXXXXX"
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="form-label text-white-50">Bio</label>
                                    <textarea
                                        className="form-control bg-dark text-white border-secondary"
                                        name="bio"
                                        rows="4"
                                        value={formData.bio}
                                        onChange={handleChange}
                                        placeholder="Tell us about yourself..."
                                    ></textarea>
                                </div>
                                {user.role === 'tutor' && (
                                    <div className="col-md-6">
                                        <label className="form-label text-white-50">Hourly Rate ($)</label>
                                        <input
                                            type="number"
                                            className="form-control bg-dark text-white border-secondary"
                                            name="hourly_rate"
                                            value={formData.hourly_rate}
                                            onChange={handleChange}
                                            min="0"
                                            step="0.01"
                                        />
                                    </div>
                                )}
                                <div className="col-12 mt-4">
                                    <button
                                        type="submit"
                                        className="glass-btn w-100"
                                        disabled={loading}
                                    >
                                        {loading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default UserProfile;
