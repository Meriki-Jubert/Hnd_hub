import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';

const StudentResources = () => {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('market'); // 'market' or 'my-resources'

    // Get user from local storage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const initials = user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : 'ST';
    const displayUser = { ...user, name: `${user.first_name} ${user.last_name}`, initials };

    const fetchResources = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost:8000/api/resources/read.php?student_id=${user.id}`);
            const data = await response.json();
            setResources(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching resources:', error);
            setLoading(false);
        }
    }, [user.id]);

    useEffect(() => {
        if (user.id) fetchResources();
    }, [user.id, fetchResources]);

    const handlePurchase = async (resource) => {
        if (!confirm(`Are you sure you want to purchase "${resource.title}" for $${resource.price}?`)) return;

        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:8000/api/resources/purchase.php', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    student_id: user.id,
                    resource_id: resource.id,
                    amount: resource.price
                }),
            });

            if (response.ok) {
                alert('Purchase successful! You can now view the file in My Resources.');
                fetchResources(); // Refresh to update status
            } else {
                alert('Purchase failed.');
            }
        } catch (error) {
            console.error('Error purchasing resource:', error);
        }
    };

    const handleView = (resource) => {
        if (!resource.file_url) {
            alert('File URL not found. Please contact support.');
            return;
        }
        // Ensure no double slashes if file_url starts with /
        const url = resource.file_url.startsWith('/') 
            ? `http://localhost:8000${resource.file_url}` 
            : `http://localhost:8000/${resource.file_url}`;
        window.open(url, '_blank');
    };

    const filteredResources = resources.filter(res => {
        const matchesSearch = res.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            res.description.toLowerCase().includes(searchTerm.toLowerCase());
        
        if (activeTab === 'my-resources') {
            return matchesSearch && res.is_purchased == 1;
        }
        return matchesSearch; // In market, show all (purchased ones will have 'View' button)
    });

    return (
        <Layout role="student" title="Resource Marketplace" user={displayUser} onSearch={setSearchTerm}>
            {/* Tabs */}
            <div className="d-flex mb-4">
                <div className="glass-card p-1 d-inline-flex gap-1">
                    <button 
                        className={`btn btn-sm px-4 rounded-pill transition-all ${activeTab === 'market' ? 'btn-primary' : 'btn-ghost text-white-50'}`}
                        onClick={() => setActiveTab('market')}
                    >
                        All Resources
                    </button>
                    <button 
                        className={`btn btn-sm px-4 rounded-pill transition-all ${activeTab === 'my-resources' ? 'btn-primary' : 'btn-ghost text-white-50'}`}
                        onClick={() => setActiveTab('my-resources')}
                    >
                        My Resources
                    </button>
                </div>
            </div>

            <div className="row g-4">
                {loading ? (
                    <p className="text-white-50 text-center">Loading resources...</p>
                ) : filteredResources.length === 0 ? (
                    <div className="col-12 text-center py-5">
                        <div className="glass-card d-inline-block p-5">
                            <i className={`fas ${activeTab === 'market' ? 'fa-search' : 'fa-shopping-bag'} fa-3x text-white-50 mb-3`}></i>
                            <p className="text-white-50 m-0">
                                {activeTab === 'market' ? 'No resources found matching your search.' : 'You haven\'t purchased any resources yet.'}
                            </p>
                        </div>
                    </div>
                ) : (
                    filteredResources.map((res) => {
                        const isPurchased = res.is_purchased == 1;
                        return (
                            <div key={res.id} className="col-md-6 col-lg-4">
                                <div className="glass-card h-100 d-flex flex-column hover-lift transition-all">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div className="d-flex align-items-center gap-2">
                                            <div className="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white fw-bold shadow-sm" style={{ width: '40px', height: '40px' }}>
                                                {res.first_name[0]}{res.last_name[0]}
                                            </div>
                                            <div>
                                                <p className="m-0 fw-bold small text-white">{res.first_name} {res.last_name}</p>
                                                <small className="text-white-50" style={{ fontSize: '0.7rem' }}>Tutor</small>
                                            </div>
                                        </div>
                                        <span className={`badge ${isPurchased ? 'bg-success' : 'bg-primary'} fs-6 fw-normal px-3 py-2 rounded-pill`}>
                                            {isPurchased ? 'Purchased' : (parseFloat(res.price) === 0 ? 'FREE' : `$${res.price}`)}
                                        </span>
                                    </div>

                                    <h5 className="fw-bold mb-2 text-white">{res.title}</h5>
                                    <p className="text-white-50 small mb-3 flex-grow-1">{res.description}</p>

                                    <div className="mt-auto pt-3 border-top border-white-10">
                                        {isPurchased ? (
                                            activeTab === 'my-resources' ? (
                                                <button
                                                    className="glass-btn-success w-100 btn-sm"
                                                    onClick={() => handleView(res)}
                                                >
                                                    <i className="fas fa-eye me-2"></i> View Resource
                                                </button>
                                            ) : (
                                                <button
                                                    className="glass-btn-secondary w-100 btn-sm"
                                                    onClick={() => setActiveTab('my-resources')}
                                                >
                                                    <i className="fas fa-check me-2"></i> View in My Resources
                                                </button>
                                            )
                                        ) : (
                                            <button
                                                className="glass-btn w-100 btn-sm"
                                                onClick={() => handlePurchase(res)}
                                            >
                                                {parseFloat(res.price) === 0 ? 'Download Now' : 'Purchase & Download'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </Layout>
    );
};

export default StudentResources;
