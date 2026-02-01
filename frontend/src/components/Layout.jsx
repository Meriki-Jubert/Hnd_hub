import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import '../styles/animations.css';
import '../styles/mobile.css';

const Layout = ({ children, role, title, user, onSearch }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const closeSidebar = () => setIsSidebarOpen(false);

    return (
        <div className="container-fluid p-0" style={{ minHeight: '100vh', position: 'relative' }}>
            {/* Background Bubbles */}
            <div className="bubbles">
                <div className="bubble"></div>
                <div className="bubble"></div>
                <div className="bubble"></div>
                <div className="bubble"></div>
                <div className="bubble"></div>
                <div className="bubble"></div>
                <div className="bubble"></div>
            </div>

            <div className="d-flex h-100">
                {/* Mobile Sidebar Overlay */}
                <div 
                    className={`sidebar-overlay d-lg-none ${isSidebarOpen ? 'open' : ''}`} 
                    onClick={closeSidebar}
                ></div>

                {/* Mobile Sidebar Container */}
                <div className={`mobile-sidebar-container d-lg-none ${isSidebarOpen ? 'open' : ''}`}>
                    <Sidebar role={role} onLinkClick={closeSidebar} />
                </div>

                {/* Desktop Sidebar Column - Fixed Width & Sticky */}
                <div className="d-none d-lg-block" style={{ width: '240px', height: '100vh', position: 'sticky', top: '0', padding: '1rem', zIndex: 1020, flexShrink: 0 }}>
                    <Sidebar role={role} />
                </div>

                {/* Main Content Column */}
                <div className="flex-grow-1 d-flex flex-column" style={{ minHeight: '100vh', width: '100%' }}>
                    {/* Sticky Topbar */}
                    <div style={{ position: 'sticky', top: '0', zIndex: 1010, padding: '1rem 1.5rem 0.5rem 1.5rem' }}>
                        <Topbar title={title} user={user} onSearch={onSearch} onToggleSidebar={toggleSidebar} />
                    </div>
                    
                    <div className="flex-grow-1 p-4">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Layout;
