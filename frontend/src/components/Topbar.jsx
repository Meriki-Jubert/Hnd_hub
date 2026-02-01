import React from 'react';
import { useNavigate } from 'react-router-dom';

const Topbar = ({ title, user, onSearch, onToggleSidebar }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="glass-card py-3 px-4 d-flex justify-content-between align-items-center transition-all">
            <div className="d-flex align-items-center gap-3">
                <button 
                    className="d-lg-none glass-btn-secondary btn-icon rounded-circle p-2 hover-bounce" 
                    style={{ width: '40px', height: '40px' }}
                    onClick={onToggleSidebar}
                >
                    <i className="fas fa-bars"></i>
                </button>
                <h4 className="m-0 fw-bold text-white">{title}</h4>
            </div>

            <div className="d-flex align-items-center gap-4">
                {/* Search Bar */}
                <div className="position-relative d-none d-md-block" style={{ width: '300px' }}>
                    <i className="fas fa-search position-absolute top-50 start-0 translate-middle-y ms-3 text-white-50"></i>
                    <input
                        type="text"
                        className="glass-input ps-5"
                        placeholder="Search..."
                        onChange={(e) => onSearch && onSearch(e.target.value)}
                    />
                </div>

                {/* Actions */}
                <div className="d-flex align-items-center gap-3">
                    <button 
                        className="glass-btn-secondary btn-icon rounded-circle p-2 hover-bounce" 
                        style={{ width: '40px', height: '40px' }}
                        onClick={() => navigate('/profile')}
                        title="My Profile"
                    >
                        <i className="fas fa-user-circle"></i>
                    </button>
                    <button 
                        className="glass-btn-secondary btn-icon rounded-circle p-2 hover-bounce" 
                        style={{ width: '40px', height: '40px' }}
                        onClick={handleLogout}
                        title="Logout"
                    >
                        <i className="fas fa-sign-out-alt"></i>
                    </button>
                </div>

                {/* Profile Info */}
                <div className="d-flex align-items-center gap-3 ps-3 border-start border-white-50">
                    <div className="text-end d-none d-sm-block">
                        <p className="m-0 fw-bold text-white small">{user.name}</p>
                        <p className="m-0 text-white-50 small">{user.role}</p>
                    </div>
                    <div
                        className="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white fw-bold shadow-sm hover-bounce"
                        style={{ width: '40px', height: '40px', cursor: 'pointer' }}
                    >
                        {user.initials}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Topbar;
