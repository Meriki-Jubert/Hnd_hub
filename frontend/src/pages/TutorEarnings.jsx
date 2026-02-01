import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';

const TutorEarnings = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const [data, setData] = useState({ wallet_balance: 0, transactions: [] });
    const [loading, setLoading] = useState(true);
    const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [momoNumber, setMomoNumber] = useState('');
    const [withdrawLoading, setWithdrawLoading] = useState(false);

    const fetchPhone = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost:8000/api/user/get_profile.php?user_id=${user.id}`);
            const data = await response.json();
            if (response.ok && data.phone_number) {
                setMomoNumber(data.phone_number);
            }
        } catch (error) {
            console.error('Error fetching phone:', error);
        }
    }, [user.id]);

    const fetchEarnings = useCallback(async () => {
        try {
            const response = await fetch(`http://localhost:8000/api/tutor/earnings.php?tutor_id=${user.id}`);
            const result = await response.json();
            if (result && Array.isArray(result.transactions)) {
                setData(result);
            } else {
                setData({ wallet_balance: result.wallet_balance || 0, transactions: [] });
            }
        } catch (error) {
            console.error('Error fetching earnings:', error);
        } finally {
            setLoading(false);
        }
    }, [user.id]);

    useEffect(() => {
        fetchEarnings();
        fetchPhone();
    }, [fetchEarnings, fetchPhone]);

    const initials = user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : 'TR';
    const displayUser = { ...user, name: `${user.first_name} ${user.last_name}`, initials };

    const handleWithdraw = () => {
        setIsWithdrawModalOpen(true);
    };

    const confirmWithdrawal = async () => {
        if (!withdrawAmount || !momoNumber) {
            alert("Please enter amount and MoMo number.");
            return;
        }
        if (parseFloat(withdrawAmount) > parseFloat(data.wallet_balance)) {
            alert("Insufficient funds.");
            return;
        }

        setWithdrawLoading(true);
        try {
            const response = await fetch('http://localhost:8000/api/tutor/withdraw.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tutor_id: user.id,
                    amount: withdrawAmount,
                    momo_number: momoNumber
                })
            });
            const res = await response.json();
            if (response.ok) {
                alert("Withdrawal successful!");
                setIsWithdrawModalOpen(false);
                setWithdrawAmount('');
                setMomoNumber('');
                fetchEarnings();
            } else {
                alert(res.message || "Withdrawal failed.");
            }
        } catch (error) {
            console.error("Error withdrawing:", error);
            alert("An error occurred.");
        } finally {
            setWithdrawLoading(false);
        }
    };

    return (
        <Layout role="tutor" title="Earnings & Wallet" user={displayUser}>
            <div className="row g-4 mb-4">
                <div className="col-md-4">
                    <div className="glass-card text-center py-5">
                        <p className="text-white-50 mb-2">Available Balance</p>
                        <h1 className="fw-bold text-success mb-4">${data.wallet_balance}</h1>
                        <button
                            className="glass-btn px-5"
                            onClick={handleWithdraw}
                        >
                            Withdraw Funds
                        </button>
                    </div>
                </div>
                <div className="col-md-8">
                    <div className="glass-card h-100">
                        <h5 className="fw-bold mb-4">Transaction History</h5>
                        <div className="table-responsive">
                            <table className="table text-white">
                                <thead>
                                    <tr>
                                        <th className="bg-transparent text-white-50 border-0">Date</th>
                                        <th className="bg-transparent text-white-50 border-0">Description</th>
                                        <th className="bg-transparent text-white-50 border-0">Type</th>
                                        <th className="bg-transparent text-white-50 border-0 text-end">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="4" className="text-center py-4 bg-transparent border-0">Loading transactions...</td></tr>
                                    ) : data.transactions.length > 0 ? (
                                        data.transactions.map((tx, index) => (
                                            <tr key={index}>
                                                <td className="bg-transparent border-white-50 align-middle">
                                                    {new Date(tx.date).toLocaleDateString()}
                                                </td>
                                                <td className="bg-transparent border-white-50 align-middle">
                                                    {tx.description}
                                                </td>
                                                <td className="bg-transparent border-white-50 align-middle">
                                                    <span className={`badge rounded-pill ${tx.type === 'session' ? 'bg-primary' : 'bg-info'}`}>
                                                        {tx.type}
                                                    </span>
                                                </td>
                                                <td className="bg-transparent border-white-50 align-middle text-end fw-bold text-success">
                                                    +${tx.amount}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan="4" className="text-center py-4 text-white-50 bg-transparent border-0">No transactions found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Withdraw Modal */}
            {isWithdrawModalOpen && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="glass-card modal-content border-0">
                            <div className="modal-header border-0">
                                <h5 className="modal-title text-white">Withdraw Funds</h5>
                                <button className="btn-close btn-close-white" onClick={() => setIsWithdrawModalOpen(false)}></button>
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="text-white-50 small">Amount to Withdraw ($)</label>
                                    <input 
                                        type="number" 
                                        className="glass-input form-control" 
                                        value={withdrawAmount} 
                                        onChange={(e) => setWithdrawAmount(e.target.value)}
                                        max={data.wallet_balance}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="text-white-50 small">Mobile Money Number</label>
                                    <input 
                                        type="text" 
                                        className="glass-input form-control" 
                                        value={momoNumber} 
                                        onChange={(e) => setMomoNumber(e.target.value)}
                                        placeholder="e.g. 2376XXXXXXXX"
                                    />
                                </div>
                            </div>
                            <div className="modal-footer border-0">
                                <button className="btn btn-secondary" onClick={() => setIsWithdrawModalOpen(false)}>Cancel</button>
                                <button 
                                    className="btn btn-success" 
                                    onClick={confirmWithdrawal}
                                    disabled={withdrawLoading}
                                >
                                    {withdrawLoading ? 'Processing...' : 'Confirm Withdrawal'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default TutorEarnings;
