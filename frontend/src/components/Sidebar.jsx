import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const Sidebar = ({ role, onLinkClick }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getLinks = () => {
        switch (role) {
            case 'student':
                return [
                    { path: '/student', icon: 'fa-home', label: 'Dashboard' },
                    { path: '/student/sessions', icon: 'fa-video', label: 'My Sessions' },
                    { path: '/student/resources', icon: 'fa-book', label: 'Resources' },
                    { path: '/student/tutors', icon: 'fa-chalkboard-teacher', label: 'Find Tutor' },
                    { path: '/student/past-questions', icon: 'fa-file-alt', label: 'Past Questions' },
                    { path: '/community', icon: 'fa-comments', label: 'Community' },
                ];
            case 'tutor':
                return [
                    { path: '/tutor', icon: 'fa-home', label: 'Dashboard' },
                    { path: '/tutor/sessions', icon: 'fa-video', label: 'My Sessions' },
                    { path: '/tutor/past-questions', icon: 'fa-file-alt', label: 'Past Questions' },
                    { path: '/tutor/earnings', icon: 'fa-wallet', label: 'Earnings' },
                    { path: '/tutor/resources', icon: 'fa-folder-open', label: 'Resources' },
                    { path: '/community', icon: 'fa-comments', label: 'Community' },
                ];
            case 'admin':
                return [
                    { path: '/admin', icon: 'fa-chart-line', label: 'Overview' },
                    { path: '/admin/users', icon: 'fa-users', label: 'Users' },
                    { path: '/admin/past-questions', icon: 'fa-clipboard-check', label: 'Past Questions' },
                    { path: '/admin/financials', icon: 'fa-money-bill-wave', label: 'Financials' },
                    { path: '/community', icon: 'fa-comments', label: 'Community' },
                ];
            default:
                return [];
        }
    };

    return (
        <div className="glass-card h-100 d-flex flex-column">
            <div className="d-flex align-items-center gap-2 mb-5 px-2">
                <i className="fas fa-graduation-cap fa-2x text-primary"></i>
                <h3 className="m-0 fw-bold">HND Hub</h3>
            </div>

            <nav className="flex-grow-1 overflow-auto custom-scrollbar" style={{ scrollbarWidth: 'thin' }}>
                <ul className="list-unstyled">
                    {getLinks().map((link) => (
                        <li key={link.path} className="mb-2 hover-bounce">
                            <NavLink
                                to={link.path}
                                onClick={onLinkClick}
                                className={({ isActive }) =>
                                    `d-flex align-items-center gap-2 px-3 py-2 rounded text-decoration-none transition-all ${isActive ? 'bg-primary text-white shadow-sm' : 'text-white-50 hover-light'
                                    }`
                                }
                                style={{ transition: 'all 0.3s ease', fontSize: '0.85rem' }}
                            >
                                <i className={`fas ${link.icon} fa-fw`} style={{ width: '20px', textAlign: 'center' }}></i>
                                <span className="fw-medium text-nowrap">{link.label}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="mt-auto px-2 pb-3">
                <button 
                    onClick={handleLogout}
                    className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
                >
                    <i className="fas fa-sign-out-alt"></i>
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
