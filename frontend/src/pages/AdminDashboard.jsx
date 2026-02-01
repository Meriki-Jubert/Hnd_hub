import React, { useState, useEffect, useCallback } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';
import Layout from '../components/Layout';
import socket from '../services/socket';

// Register ChartJS
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

const AdminDashboard = () => {
    const user = { name: 'System Admin', role: 'Admin', initials: 'AD' };
    const [activeTab, setActiveTab] = useState('overview'); // overview, financials, system
    // const [loading, setLoading] = useState(true);

    // Data States
    const [overviewStats, setOverviewStats] = useState({
        total_users: 0,
        total_sessions: 0,
        revenue: 0,
        pending_verifications: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    
    const [financials, setFinancials] = useState({
        circulating_money: 0,
        total_revenue: 0,
        transaction_volume: 0,
        revenue_trend: [],
        revenue_distribution: []
    });
    const [financialPeriod, setFinancialPeriod] = useState('all');

    const [systemStatus, setSystemStatus] = useState({
        services: { database: 'Checking...', api: 'Checking...', socket: 'Checking...' },
        maintenance_mode: false,
        maintenance_config: { enabled: false, target_time: '', message: '' },
        logs: [],
        performance: { response_time: '-', active_connections: '-', cpu_load: '-' }
    });

    const [maintenanceInput, setMaintenanceInput] = useState({
        targetTime: '',
        expectedEndTime: '',
        message: 'The system is undergoing scheduled maintenance.'
    });

    useEffect(() => {
        if (systemStatus.maintenance_config) {
            setMaintenanceInput({
                targetTime: systemStatus.maintenance_config.target_time || '',
                expectedEndTime: systemStatus.maintenance_config.expected_end_time || '',
                message: systemStatus.maintenance_config.message || 'The system is undergoing scheduled maintenance.'
            });
        }
    }, [systemStatus.maintenance_config]);

    const fetchOverviewStats = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:8000/api/admin/stats.php');
            const data = await response.json();
            if (data) setOverviewStats(data);
        } catch (error) {
            console.error('Error fetching overview:', error);
        }
    }, []);

    const fetchRecentActivity = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:8000/api/admin/activity.php');
            const data = await response.json();
            if (Array.isArray(data)) {
                setRecentActivity(data);
            }
        } catch (error) {
            console.error('Error fetching activity:', error);
        }
    }, []);

    const fetchFinancials = useCallback(async () => {
        // setLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/admin/financials.php?period=${financialPeriod}`);
            const data = await response.json();
            if (data) setFinancials(data);
        } catch (error) {
            console.error('Error fetching financials:', error);
        } finally {
            // setLoading(false);
        }
    }, [financialPeriod]);

    const fetchSystemStatus = useCallback(async () => {
        // setLoading(true);
        try {
            const response = await fetch('http://localhost:8000/api/admin/system.php');
            const data = await response.json();
            if (data) setSystemStatus(data);
        } catch (error) {
            console.error('Error fetching system status:', error);
        } finally {
            // setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Ensure socket is connected and join admin room
        if (!socket.connected) socket.connect();
        socket.emit('join_admin_room');

        fetchOverviewStats();
        fetchFinancials();
        fetchSystemStatus();
        fetchRecentActivity();

        // Listen for real-time updates
        socket.on('admin_stats_update', (data) => {
            setOverviewStats(prev => ({ ...prev, ...data }));
        });

        socket.on('new_activity', (activity) => {
            // Format incoming socket activity to match API structure if needed
            // Or just prepend it
            setRecentActivity(prev => [activity, ...prev].slice(0, 50));
        });

        return () => {
            socket.off('admin_stats_update');
            socket.off('new_activity');
        };
    }, [financialPeriod, fetchOverviewStats, fetchFinancials, fetchSystemStatus, fetchRecentActivity]);

    const toggleMaintenance = async (enable) => {
        // If enabling, require confirmation if instant
        if (enable && !maintenanceInput.targetTime) {
            if (!window.confirm("Are you sure you want to enable Maintenance Mode immediately? This will disconnect all users.")) return;
        }

        try {
            const response = await fetch('http://localhost:8000/api/admin/system.php', {
                method: 'POST',
                body: JSON.stringify({ 
                    maintenance: enable,
                    target_time: maintenanceInput.targetTime,
                    expected_end_time: maintenanceInput.expectedEndTime,
                    message: maintenanceInput.message
                })
            });
            const data = await response.json();
            
            // Update local state
            setSystemStatus(prev => ({ 
                ...prev, 
                maintenance_mode: enable,
                maintenance_config: data.config
            }));
        } catch (error) {
            console.error('Error toggling maintenance:', error);
        }
    };

    const exportFinancials = () => {
        const headers = ["Metric", "Value"];
        const rows = [
            ["Total Revenue", financials.total_revenue],
            ["Transaction Volume", financials.transaction_volume],
            ["Circulating Money", financials.circulating_money]
        ];
        
        let csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n" 
            + rows.map(e => e.join(",")).join("\n");
            
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `financial_report_${financialPeriod}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Chart Data Preparation
    const lineChartData = {
        labels: financials.revenue_trend.map(d => d.date),
        datasets: [
            {
                label: 'Revenue ($)',
                data: financials.revenue_trend.map(d => d.revenue),
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
            },
        ],
    };

    const pieChartData = {
        labels: financials.revenue_distribution.map(d => d.category),
        datasets: [
            {
                data: financials.revenue_distribution.map(d => d.revenue),
                backgroundColor: ['#36A2EB', '#FF6384', '#FFCE56'],
                borderWidth: 1,
            },
        ],
    };

    return (
        <Layout role="admin" title="Admin Dashboard" user={user}>
            {/* Tabs */}
            <ul className="nav nav-pills mb-4 gap-2">
                <li className="nav-item">
                    <button 
                        className={`nav-link ${activeTab === 'overview' ? 'active bg-primary' : 'bg-transparent text-white border border-white-50'}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        Overview
                    </button>
                </li>
                <li className="nav-item">
                    <button 
                        className={`nav-link ${activeTab === 'financials' ? 'active bg-primary' : 'bg-transparent text-white border border-white-50'}`}
                        onClick={() => setActiveTab('financials')}
                    >
                        Financials
                    </button>
                </li>
                <li className="nav-item">
                    <button 
                        className={`nav-link ${activeTab === 'system' ? 'active bg-primary' : 'bg-transparent text-white border border-white-50'}`}
                        onClick={() => setActiveTab('system')}
                    >
                        System Health
                    </button>
                </li>
            </ul>

            {/* Content */}
            {activeTab === 'overview' && (
                <>
                    <div className="row g-4 mb-4">
                        <div className="col-md-3">
                            <div className="glass-card">
                                <p className="text-white-50 mb-1">Total Users</p>
                                <h3 className="fw-bold m-0">{overviewStats.total_users}</h3>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="glass-card">
                                <p className="text-white-50 mb-1">Total Sessions</p>
                                <h3 className="fw-bold m-0 text-primary">{overviewStats.total_sessions}</h3>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="glass-card">
                                <p className="text-white-50 mb-1">Platform Revenue</p>
                                <h3 className="fw-bold m-0 text-success">${overviewStats.revenue}</h3>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="glass-card">
                                <p className="text-white-50 mb-1">Pending Verifications</p>
                                <h3 className="fw-bold m-0 text-warning">{overviewStats.pending_verifications}</h3>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card">
                        <h5 className="fw-bold mb-4">Recent Activity</h5>
                        {recentActivity.length === 0 ? (
                            <p className="text-white-50">No recent activity or waiting for live updates...</p>
                        ) : (
                            <div className="list-group list-group-flush" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                {recentActivity.map((act, i) => (
                                    <div key={i} className="list-group-item bg-transparent text-white border-white-50 py-3">
                                        <div className="d-flex justify-content-between align-items-center mb-1">
                                            <div>
                                                <span className={`badge me-2 ${
                                                    act.type === 'session' ? 'bg-primary' : 
                                                    act.type === 'transaction' ? 'bg-success' : 
                                                    act.type === 'resource' ? 'bg-info' : 'bg-secondary'
                                                }`}>
                                                    {act.type ? act.type.toUpperCase() : 'EVENT'}
                                                </span>
                                                <span className="fw-bold">{act.user}</span>
                                            </div>
                                            <small className="text-white-50">{new Date(act.created_at).toLocaleString()}</small>
                                        </div>
                                        <div className="d-flex justify-content-between">
                                            <span className="text-white-50">{act.title}</span>
                                            {act.amount && parseFloat(act.amount) > 0 && (
                                                <span className="text-success fw-bold">${parseFloat(act.amount).toFixed(2)}</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

            {activeTab === 'financials' && (
                <>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h4 className="fw-bold">Financial Performance</h4>
                        <div className="d-flex gap-2">
                            <select 
                                className="form-select glass-input w-auto text-white bg-dark" 
                                value={financialPeriod}
                                onChange={(e) => setFinancialPeriod(e.target.value)}
                            >
                                <option value="all">All Time</option>
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                                <option value="quarterly">Quarterly</option>
                                <option value="annually">Annually</option>
                            </select>
                            <button className="btn btn-outline-light" onClick={exportFinancials}>
                                <i className="fas fa-download me-2"></i> Export CSV
                            </button>
                        </div>
                    </div>

                    <div className="row g-4 mb-4">
                        <div className="col-md-4">
                            <div className="glass-card">
                                <p className="text-white-50 mb-1">Total Revenue</p>
                                <h3 className="fw-bold text-success">${financials.total_revenue}</h3>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="glass-card">
                                <p className="text-white-50 mb-1">Transaction Volume</p>
                                <h3 className="fw-bold text-primary">${financials.transaction_volume}</h3>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="glass-card">
                                <p className="text-white-50 mb-1">Circulating Money</p>
                                <h3 className="fw-bold text-info">${financials.circulating_money}</h3>
                            </div>
                        </div>
                    </div>

                    <div className="row g-4">
                        <div className="col-md-8">
                            <div className="glass-card h-100">
                                <h5 className="fw-bold mb-4">Revenue Trend</h5>
                                <Line options={{ responsive: true, plugins: { legend: { position: 'top' }, title: { display: false } } }} data={lineChartData} />
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="glass-card h-100">
                                <h5 className="fw-bold mb-4">Revenue Source</h5>
                                <Pie data={pieChartData} />
                            </div>
                        </div>
                    </div>
                </>
            )}

            {activeTab === 'system' && (
                <>
                    <div className="row g-4 mb-4">
                        <div className="col-md-6">
                            <div className="glass-card h-100">
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <h5 className="fw-bold m-0">System Health</h5>
                                    {systemStatus.maintenance_mode && <span className="badge bg-warning text-dark">MAINTENANCE MODE</span>}
                                </div>
                                <div className="d-flex flex-column gap-3">
                                    <div className="d-flex justify-content-between align-items-center border-bottom border-white-50 pb-2">
                                        <span>Database</span>
                                        <span className={`badge ${systemStatus.services.database === 'Connected' ? 'bg-success' : 'bg-danger'}`}>{systemStatus.services.database}</span>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-center border-bottom border-white-50 pb-2">
                                        <span>Backend API</span>
                                        <span className="badge bg-success">{systemStatus.services.api}</span>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-center pb-2">
                                        <span>Socket Server</span>
                                        <span className={`badge ${socket.connected ? 'bg-success' : 'bg-warning'}`}>{socket.connected ? 'Connected' : 'Disconnected'}</span>
                                    </div>
                                </div>
                                
                                <div className="mt-4 pt-4 border-top border-white-50">
                                    <h6 className="fw-bold mb-3">Maintenance Control</h6>
                                    
                                    <div className="mb-3">
                                        <label className="form-label text-white-50">Maintenance Message</label>
                                        <input 
                                            type="text" 
                                            className="form-control glass-input text-white" 
                                            value={maintenanceInput.message}
                                            onChange={(e) => setMaintenanceInput({...maintenanceInput, message: e.target.value})}
                                            disabled={systemStatus.maintenance_mode}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label text-white-50">Target Start Time (Optional)</label>
                                        <input 
                                            type="datetime-local" 
                                            className="form-control glass-input text-white" 
                                            value={maintenanceInput.targetTime}
                                            onChange={(e) => setMaintenanceInput({...maintenanceInput, targetTime: e.target.value})}
                                            disabled={systemStatus.maintenance_mode}
                                        />
                                        <div className="form-text text-white-50">Leave empty for instant activation.</div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label text-white-50">Expected Completion Time (Optional)</label>
                                        <input 
                                            type="datetime-local" 
                                            className="form-control glass-input text-white" 
                                            value={maintenanceInput.expectedEndTime}
                                            onChange={(e) => setMaintenanceInput({...maintenanceInput, expectedEndTime: e.target.value})}
                                            disabled={systemStatus.maintenance_mode}
                                        />
                                        <div className="form-text text-white-50">Used to show a countdown to users.</div>
                                    </div>

                                    <div className="form-check form-switch mb-2">
                                        <input 
                                            className="form-check-input" 
                                            type="checkbox" 
                                            id="maintenanceSwitch" 
                                            checked={systemStatus.maintenance_mode}
                                            onChange={(e) => toggleMaintenance(e.target.checked)}
                                        />
                                        <label className="form-check-label" htmlFor="maintenanceSwitch">
                                            {systemStatus.maintenance_mode ? 'Maintenance Mode Enabled' : 'Enable Maintenance Mode'}
                                        </label>
                                    </div>
                                    
                                    {systemStatus.maintenance_mode && (
                                        <div className="alert alert-warning mt-2 mb-0 py-2">
                                            <small><i className="fas fa-exclamation-triangle me-2"></i>System is in maintenance mode.</small>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="glass-card h-100">
                                <h5 className="fw-bold mb-4">Performance Metrics</h5>
                                <div className="row text-center">
                                    <div className="col-4">
                                        <h4 className="fw-bold text-info">{systemStatus.performance.response_time}</h4>
                                        <small className="text-white-50">Response Time</small>
                                    </div>
                                    <div className="col-4">
                                        <h4 className="fw-bold text-info">{systemStatus.performance.active_connections}</h4>
                                        <small className="text-white-50">Active Users</small>
                                    </div>
                                    <div className="col-4">
                                        <h4 className="fw-bold text-info">{systemStatus.performance.cpu_load}</h4>
                                        <small className="text-white-50">CPU Load</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h5 className="fw-bold m-0">System Logs</h5>
                            <div className="input-group w-25">
                                <input type="text" className="form-control form-control-sm glass-input" placeholder="Search logs..." />
                            </div>
                        </div>
                        <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            <table className="table table-dark table-hover bg-transparent">
                                <thead>
                                    <tr>
                                        <th className="bg-transparent text-white border-white-50">Time</th>
                                        <th className="bg-transparent text-white border-white-50">Level</th>
                                        <th className="bg-transparent text-white border-white-50">Message</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {systemStatus.logs && systemStatus.logs.length > 0 ? (
                                        systemStatus.logs.map((log, i) => (
                                            <tr key={i}>
                                                <td className="bg-transparent text-white-50 border-white-50" style={{whiteSpace: 'nowrap'}}>
                                                    {log.created_at}
                                                </td>
                                                <td className="bg-transparent border-white-50">
                                                    <span className={`badge ${
                                                        log.level === 'error' ? 'bg-danger' : 
                                                        log.level === 'warning' ? 'bg-warning text-dark' : 'bg-info'
                                                    }`}>
                                                        {log.level.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="bg-transparent text-white border-white-50">{log.message}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="3" className="text-center text-white-50 bg-transparent border-white-50 py-4">
                                                No logs available
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </Layout>
    );
};

export default AdminDashboard;
