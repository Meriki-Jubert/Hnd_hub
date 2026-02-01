import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    // const [filteredUsers, setFilteredUsers] = useState([]); // Removed for useMemo
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [newUser, setNewUser] = useState({ first_name: '', last_name: '', email: '', role: 'student' });

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchUsers = React.useCallback(async () => {
        try {
            const response = await fetch('http://localhost:8000/api/users/read.php');
            const data = await response.json();
            setUsers(data);
            // setFilteredUsers(data); // Removed
            setLoading(false);
        } catch (error) {
            console.error('Error fetching users:', error);
            setLoading(false);
        }
    }, []);

    const filteredUsers = React.useMemo(() => {
        let filtered = users;

        if (filterRole !== 'All') {
            filtered = filtered.filter(u => u.role === filterRole);
        }

        if (filterStatus === 'Banned') {
            filtered = filtered.filter(u => u.is_banned == 1);
        } else if (filterStatus === 'Active') {
            filtered = filtered.filter(u => u.is_banned == 0);
        }

        if (searchTerm) {
            filtered = filtered.filter(u =>
                u.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.email.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        return filtered;
    }, [users, filterRole, filterStatus, searchTerm]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    /* Removed useEffect debounce and state setter for filtering
    useEffect(() => {
        const timer = setTimeout(() => {
            filterUsers();
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm, filterRole, filterStatus, users]);
    */

    /* Removed filterUsers function as it is now useMemo */

    const handleAddUser = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:8000/api/users/create.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser),
            });

            const data = await response.json();
            if (response.ok) {
                alert(`User created! Temp Password: ${data.temp_password}\nPlease save this password and share with the user.`);
                setShowAddModal(false);
                setNewUser({ first_name: '', last_name: '', email: '', role: 'student' });
                fetchUsers();
            } else {
                alert(data.message || 'Failed to create user');
            }
        } catch (error) {
            console.error('Error creating user:', error);
        }
    };

    const handleEditUser = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:8000/api/users/update.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(selectedUser),
            });

            if (response.ok) {
                alert('User updated successfully!');
                setShowEditModal(false);
                setSelectedUser(null);
                fetchUsers();
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to update user');
            }
        } catch (error) {
            console.error('Error updating user:', error);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!confirm('Are you sure you want to delete this user? This cannot be undone.')) return;

        try {
            const response = await fetch('http://localhost:8000/api/users/delete.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: userId }),
            });

            if (response.ok) {
                alert('User deleted successfully!');
                fetchUsers();
            } else {
                alert('Failed to delete user');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
        }
    };

    const [showBanModal, setShowBanModal] = useState(false);
    const [userToBan, setUserToBan] = useState(null);
    const [selectedReasons, setSelectedReasons] = useState([]);
    const [customBanReason, setCustomBanReason] = useState('');
    const [banDuration, setBanDuration] = useState('24h');
    const [isSubmittingBan, setIsSubmittingBan] = useState(false);

    const banReasonsList = {
        'Behavioral': [
            { id: 1, reason: 'Harassment/Bullying' },
            { id: 2, reason: 'Inappropriate Language' },
            { id: 3, reason: 'Spamming' }
        ],
        'Content': [
            { id: 4, reason: 'Inappropriate Content' },
            { id: 5, reason: 'Plagiarism' },
            { id: 6, reason: 'Misinformation' }
        ],
        'System': [
            { id: 7, reason: 'Suspicious Activity' },
            { id: 8, reason: 'Multiple Account Violation' }
        ]
    };

    const openBanModal = (user) => {
        setUserToBan(user);
        setSelectedReasons([]);
        setCustomBanReason('');
        setBanDuration('24h');
        setShowBanModal(true);
    };

    const handleReasonToggle = (reason) => {
        setSelectedReasons(prev => 
            prev.includes(reason) 
                ? prev.filter(r => r !== reason)
                : [...prev, reason]
        );
    };

    const handleBanUser = async (e) => {
        e.preventDefault();
        if (!userToBan) return;
        if (selectedReasons.length === 0 && !customBanReason.trim()) {
            alert('Please select at least one reason or provide custom details.');
            return;
        }

        setIsSubmittingBan(true);
        try {
            // Combine reasons
            const fullReason = [
                ...selectedReasons, 
                customBanReason ? `Custom: ${customBanReason}` : ''
            ].filter(Boolean).join(' | ');

            const response = await fetch('http://localhost:8000/api/admin/ban_user.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    user_id: userToBan.id, 
                    action: 'ban',
                    reason: fullReason,
                    duration: banDuration,
                    custom_reason: customBanReason
                }),
            });

            if (response.ok) {
                alert(`User ${userToBan.first_name} has been banned.`);
                setShowBanModal(false);
                fetchUsers();
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to ban user');
            }
        } catch (error) {
            console.error('Error banning user:', error);
            alert('An error occurred while banning the user.');
        } finally {
            setIsSubmittingBan(false);
        }
    };

    const handleUnbanUser = async (user) => {
        if (!confirm(`Are you sure you want to unban ${user.first_name}?`)) return;

        try {
            const response = await fetch('http://localhost:8000/api/admin/ban_user.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    user_id: user.id, 
                    action: 'unban' 
                }),
            });

            if (response.ok) {
                alert(`User ${user.first_name} has been unbanned.`);
                fetchUsers();
            } else {
                alert('Failed to unban user');
            }
        } catch (error) {
            console.error('Error unbanning user:', error);
        }
    };

    const handleResetPassword = async (userId) => {
        if (!confirm('Reset this user\'s password? They will receive an email with a temporary password.')) return;

        try {
            const response = await fetch('http://localhost:8000/api/users/reset_password.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: userId }),
            });

            const data = await response.json();
            if (response.ok) {
                alert(`Password reset! Temp Password: ${data.temp_password}\nEmail: ${data.user_email}\n\nPlease share this with the user.`);
            } else {
                alert(data.message || 'Failed to reset password');
            }
        } catch (error) {
            console.error('Error resetting password:', error);
        }
    };

    return (
        <Layout role="admin" title="User Management" user={user} onSearch={setSearchTerm}>
            <div className="mb-4">
                <h2 className="fw-bold text-white">User Management</h2>
                <p className="text-white-50 small">Manage all users, roles, and permissions</p>
            </div>

            {/* Stats & Add Button */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex gap-3">
                    <div className="glass-card px-3 py-2">
                        <small className="text-white-50">Total Users</small>
                        <h5 className="m-0 fw-bold">{users.length}</h5>
                    </div>
                    <div className="glass-card px-3 py-2">
                        <small className="text-white-50">Active</small>
                        <h5 className="m-0 fw-bold text-success">{users.filter(u => u.is_banned == 0).length}</h5>
                    </div>
                    <div className="glass-card px-3 py-2">
                        <small className="text-white-50">Banned</small>
                        <h5 className="m-0 fw-bold text-danger">{users.filter(u => u.is_banned == 1).length}</h5>
                    </div>
                </div>
                <button className="glass-btn" onClick={() => setShowAddModal(true)}>
                    <i className="fas fa-user-plus me-2"></i>Add User
                </button>
            </div>

            {/* Filters */}
            <div className="glass-card mb-4">
                <div className="row g-3">
                    <div className="col-md-6">
                        <select
                            className="glass-input form-select bg-transparent text-white"
                            value={filterRole}
                            onChange={(e) => setFilterRole(e.target.value)}
                        >
                            <option value="All" className="text-dark">All Roles</option>
                            <option value="student" className="text-dark">Student</option>
                            <option value="tutor" className="text-dark">Tutor</option>
                            <option value="admin" className="text-dark">Admin</option>
                        </select>
                    </div>
                    <div className="col-md-6">
                        <select
                            className="glass-input form-select bg-transparent text-white"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="All" className="text-dark">All Status</option>
                            <option value="Active" className="text-dark">Active</option>
                            <option value="Banned" className="text-dark">Banned</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Users Table */}
            <div className="glass-card">
                {loading ? (
                    <p className="text-white-50 text-center p-4">Loading users...</p>
                ) : filteredUsers.length === 0 ? (
                    <p className="text-white-50 text-center p-4">No users match your filters.</p>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-dark table-hover">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Stats</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((u) => (
                                    <tr key={u.id}>
                                        <td>{u.first_name} {u.last_name}</td>
                                        <td>{u.email}</td>
                                        <td><span className="badge bg-primary">{u.role}</span></td>
                                        <td>
                                            {u.is_banned == 1 ? (
                                                <span className="badge bg-danger">Banned</span>
                                            ) : (
                                                <span className="badge bg-success">Active</span>
                                            )}
                                        </td>
                                        <td className="small text-white-50">
                                            Q: {u.questions_count} | A: {u.answers_count} | U: {u.uploads_count}
                                        </td>
                                        <td>
                                            <div className="btn-group btn-group-sm">
                                                <button className="btn btn-outline-light btn-sm" onClick={() => { setSelectedUser(u); setShowEditModal(true); }} title="Edit">
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button className="btn btn-outline-warning btn-sm" onClick={() => handleResetPassword(u.id, u.email)} title="Reset Password">
                                                    <i className="fas fa-key"></i>
                                                </button>
                                                {u.is_banned == 1 ? (
                                                    <button
                                                        className="btn btn-outline-success btn-sm"
                                                        onClick={() => handleUnbanUser(u)}
                                                        title="Unban"
                                                    >
                                                        <i className="fas fa-unlock"></i>
                                                    </button>
                                                ) : (
                                                    <button
                                                        className="btn btn-outline-warning btn-sm"
                                                        onClick={() => openBanModal(u)}
                                                        title="Ban"
                                                    >
                                                        <i className="fas fa-ban"></i>
                                                    </button>
                                                )}
                                                <button className="btn btn-outline-danger btn-sm" onClick={() => handleDeleteUser(u.id)} title="Delete">
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Enhanced Ban User Modal */}
            {showBanModal && userToBan && (
                <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content glass-card border-0">
                            <div className="modal-header border-0">
                                <h5 className="modal-title text-white">Ban User: {userToBan.first_name} {userToBan.last_name}</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowBanModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                <form onSubmit={handleBanUser}>
                                    <div className="row">
                                        <div className="col-md-7 border-end border-secondary">
                                            <h6 className="text-white-50 mb-3">Select Violation Reasons</h6>
                                            <div className="overflow-auto" style={{ maxHeight: '300px' }}>
                                                {Object.entries(banReasonsList).map(([category, reasons]) => (
                                                    <div key={category} className="mb-3">
                                                        <strong className="text-primary d-block mb-2">{category}</strong>
                                                        {reasons.map(r => (
                                                            <div key={r.id} className="form-check mb-1">
                                                                <input
                                                                    className="form-check-input"
                                                                    type="checkbox"
                                                                    id={`reason-${r.id}`}
                                                                    checked={selectedReasons.includes(r.reason)}
                                                                    onChange={() => handleReasonToggle(r.reason)}
                                                                />
                                                                <label className="form-check-label text-white small" htmlFor={`reason-${r.id}`}>
                                                                    {r.reason}
                                                                </label>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="col-md-5">
                                            <div className="mb-3">
                                                <label className="form-label text-white-50">Ban Duration</label>
                                                <select 
                                                    className="form-select bg-transparent text-white glass-input"
                                                    value={banDuration}
                                                    onChange={(e) => setBanDuration(e.target.value)}
                                                >
                                                    <option className="text-dark" value="24h">24 Hours</option>
                                                    <option className="text-dark" value="7d">7 Days</option>
                                                    <option className="text-dark" value="30d">30 Days</option>
                                                    <option className="text-dark" value="permanent">Permanent</option>
                                                </select>
                                            </div>
                                            <div className="mb-3">
                                                <label className="form-label text-white-50">Custom Details / Notes</label>
                                                <textarea 
                                                    className="form-control bg-transparent text-white glass-input"
                                                    rows="4"
                                                    value={customBanReason}
                                                    onChange={(e) => setCustomBanReason(e.target.value)}
                                                    placeholder="Additional details about the violation..."
                                                ></textarea>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="alert alert-warning mt-3 mb-0">
                                        <div className="d-flex align-items-center">
                                            <i className="fas fa-exclamation-triangle me-2 text-warning fs-4"></i>
                                            <div>
                                                <strong>Confirm Ban Action</strong>
                                                <div className="small">
                                                    User will be notified immediately. 
                                                    {banDuration === 'permanent' ? ' Access will be permanently revoked.' : ` Access revoked for ${banDuration}.`}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="d-flex justify-content-end gap-2 mt-4">
                                        <button type="button" className="btn btn-secondary" onClick={() => setShowBanModal(false)}>Cancel</button>
                                        <button type="submit" className="btn btn-danger" disabled={isSubmittingBan}>
                                            {isSubmittingBan ? 'Processing...' : 'Confirm Ban'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add User Modal */}
            {showAddModal && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                        <div className="glass-card modal-content border-0">
                            <div className="modal-header border-0">
                                <h5 className="modal-title">Add New User</h5>
                                <button className="btn-close btn-close-white" onClick={() => setShowAddModal(false)}></button>
                            </div>
                            <form onSubmit={handleAddUser}>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="text-white-50 small">First Name</label>
                                        <input type="text" className="glass-input" value={newUser.first_name} onChange={(e) => setNewUser({ ...newUser, first_name: e.target.value })} required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="text-white-50 small">Last Name</label>
                                        <input type="text" className="glass-input" value={newUser.last_name} onChange={(e) => setNewUser({ ...newUser, last_name: e.target.value })} required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="text-white-50 small">Email</label>
                                        <input type="email" className="glass-input" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="text-white-50 small">Role</label>
                                        <select className="glass-input form-select bg-transparent text-white" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                                            <option value="student" className="text-dark">Student</option>
                                            <option value="tutor" className="text-dark">Tutor</option>
                                            <option value="admin" className="text-dark">Admin</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer border-0">
                                    <button type="button" className="glass-btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                                    <button type="submit" className="glass-btn">Create User</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && selectedUser && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                        <div className="glass-card modal-content border-0">
                            <div className="modal-header border-0">
                                <h5 className="modal-title">Edit User</h5>
                                <button className="btn-close btn-close-white" onClick={() => setShowEditModal(false)}></button>
                            </div>
                            <form onSubmit={handleEditUser}>
                                <div className="modal-body">
                                    <div className="mb-3">
                                        <label className="text-white-50 small">First Name</label>
                                        <input type="text" className="glass-input" value={selectedUser.first_name} onChange={(e) => setSelectedUser({ ...selectedUser, first_name: e.target.value })} required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="text-white-50 small">Last Name</label>
                                        <input type="text" className="glass-input" value={selectedUser.last_name} onChange={(e) => setSelectedUser({ ...selectedUser, last_name: e.target.value })} required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="text-white-50 small">Email</label>
                                        <input type="email" className="glass-input" value={selectedUser.email} onChange={(e) => setSelectedUser({ ...selectedUser, email: e.target.value })} required />
                                    </div>
                                    <div className="mb-3">
                                        <label className="text-white-50 small">Role</label>
                                        <select className="glass-input form-select bg-transparent text-white" value={selectedUser.role} onChange={(e) => setSelectedUser({ ...selectedUser, role: e.target.value })}>
                                            <option value="student" className="text-dark">Student</option>
                                            <option value="tutor" className="text-dark">Tutor</option>
                                            <option value="admin" className="text-dark">Admin</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer border-0">
                                    <button type="button" className="glass-btn-secondary" onClick={() => setShowEditModal(false)}>Cancel</button>
                                    <button type="submit" className="glass-btn">Update User</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default AdminUsers;
