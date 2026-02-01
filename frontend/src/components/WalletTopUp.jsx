import React, { useState, useEffect } from 'react';

const WalletTopUp = ({ user, onSuccess }) => {
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1); // 1: Input, 2: Provider, 3: Processing
    const [provider, setProvider] = useState('');
    const [phone, setPhone] = useState('');

    useEffect(() => {
        // Fetch fresh phone number from DB
        const fetchPhone = async () => {
            if (!user.id) return;
            try {
                const response = await fetch(`http://localhost:8000/api/user/get_profile.php?user_id=${user.id}`);
                const data = await response.json();
                if (response.ok && data.phone_number) {
                    setPhone(data.phone_number);
                } else {
                    // Fallback to local user prop if DB fetch fails or is empty
                    setPhone(user.phone_number || user.phone || '');
                }
            } catch (error) {
                console.error('Error fetching phone:', error);
                setPhone(user.phone_number || user.phone || '');
            }
        };
        fetchPhone();
    }, [user.id, user.phone_number, user.phone]);

    const initiateMockPayment = async () => {
        if (!amount || amount < 100) {
            alert("Minimum deposit is 100 XAF");
            return;
        }
        setStep(2);
    };

    const confirmPayment = async () => {
        if (!phone || phone.length < 9) {
            alert("Please enter a valid phone number");
            return;
        }

        setLoading(true);
        setStep(3);

        // Simulate Network Delay (3 seconds)
        setTimeout(async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('http://localhost:8000/api/wallet/mock_deposit.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        amount: amount,
                        phone: phone,
                        provider: provider
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    alert(`Payment Successful! Transaction ID: ${data.data.transaction_id}`);
                    setAmount('');
                    setStep(1);
                    if (onSuccess) onSuccess();
                } else {
                    alert(data.message || "Payment Failed");
                    setStep(2);
                }
            } catch (error) {
                console.error("Payment Error:", error);
                alert("An error occurred during payment simulation.");
                setStep(2);
            } finally {
                setLoading(false);
            }
        }, 3000);
    };

    return (
        <div className="glass-card p-4 mb-4">
            <h5 className="fw-bold text-white mb-3">Top Up Wallet (Simulated)</h5>
            
            {step === 1 && (
                <div className="input-group mb-3">
                    <span className="input-group-text glass-input text-white border-0">XAF</span>
                    <input 
                        type="number" 
                        className="form-control glass-input text-white" 
                        placeholder="Amount" 
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                    />
                    <button 
                        className="btn btn-primary" 
                        onClick={initiateMockPayment}
                    >
                        Next
                    </button>
                </div>
            )}

            {step === 2 && (
                <div className="animate-fade-in">
                    <p className="text-white-50 mb-3">Select Payment Provider:</p>
                    <div className="d-flex gap-3 mb-3">
                        <button 
                            className={`btn flex-grow-1 ${provider === 'MTN' ? 'btn-warning' : 'glass-btn'}`}
                            onClick={() => setProvider('MTN')}
                            disabled={loading}
                        >
                            MTN MoMo
                        </button>
                        <button 
                            className={`btn flex-grow-1 ${provider === 'ORANGE' ? 'btn-danger' : 'glass-btn'}`}
                            onClick={() => setProvider('ORANGE')}
                            disabled={loading}
                        >
                            Orange Money
                        </button>
                    </div>

                    <div className="mb-3">
                        <input 
                            type="text" 
                            className="form-control glass-input text-white" 
                            placeholder="Phone Number (e.g. 612345678)" 
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            disabled={loading}
                        />
                    </div>

                    <div className="d-flex gap-2">
                        <button 
                            className="btn btn-secondary flex-grow-1"
                            onClick={() => setStep(1)}
                            disabled={loading}
                        >
                            Back
                        </button>
                        <button 
                            className="btn btn-success flex-grow-1"
                            onClick={confirmPayment}
                            disabled={loading || !provider}
                        >
                            {loading ? 'Processing...' : 'Confirm Payment'}
                        </button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="text-center py-4 animate-fade-in">
                    <div className="spinner-border text-primary mb-3" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="text-white-50">Processing payment via {provider}...</p>
                    <p className="text-white small">Please approve the prompt on your phone.</p>
                </div>
            )}

            <small className="text-white-50 d-block mt-3">
                <i className="fas fa-info-circle me-1"></i> 
                Academic Simulation Mode: No real money will be charged.
            </small>
        </div>
    );
};

export default WalletTopUp;