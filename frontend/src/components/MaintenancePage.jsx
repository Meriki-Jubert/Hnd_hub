import React, { useState, useEffect } from 'react';

const MaintenancePage = ({ message, expectedEndTime }) => {
    const [timeLeft, setTimeLeft] = useState(null);

    useEffect(() => {
        if (!expectedEndTime) return;

        const calculateTimeLeft = () => {
            const difference = +new Date(expectedEndTime) - +new Date();
            
            if (difference > 0) {
                return {
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60)
                };
            }
            return null;
        };

        setTimeLeft(calculateTimeLeft());

        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearInterval(timer);
    }, [expectedEndTime]);

    return (
        <div className="d-flex flex-column align-items-center justify-content-center vh-100 bg-dark text-white text-center p-4">
            <div className="glass-card p-5" style={{ maxWidth: '600px', width: '100%' }}>
                <i className="fas fa-tools fa-4x text-warning mb-4"></i>
                <h1 className="fw-bold mb-3">System Under Maintenance</h1>
                <p className="lead text-white-50 mb-4">
                    {message || "We are currently performing scheduled maintenance to improve our services. Please check back later."}
                </p>
                
                {timeLeft && (
                    <div className="alert alert-info bg-transparent border-info text-info mb-4">
                        <h5 className="mb-3">Estimated Time Remaining</h5>
                        <div className="d-flex justify-content-center gap-3">
                            <div className="text-center">
                                <h2 className="fw-bold m-0">{timeLeft.days}</h2>
                                <small>Days</small>
                            </div>
                            <div className="text-center">
                                <h2 className="fw-bold m-0">:</h2>
                            </div>
                            <div className="text-center">
                                <h2 className="fw-bold m-0">{String(timeLeft.hours).padStart(2, '0')}</h2>
                                <small>Hours</small>
                            </div>
                            <div className="text-center">
                                <h2 className="fw-bold m-0">:</h2>
                            </div>
                            <div className="text-center">
                                <h2 className="fw-bold m-0">{String(timeLeft.minutes).padStart(2, '0')}</h2>
                                <small>Minutes</small>
                            </div>
                            <div className="text-center">
                                <h2 className="fw-bold m-0">:</h2>
                            </div>
                            <div className="text-center">
                                <h2 className="fw-bold m-0">{String(timeLeft.seconds).padStart(2, '0')}</h2>
                                <small>Seconds</small>
                            </div>
                        </div>
                    </div>
                )}
                
                <button className="btn btn-outline-light mt-2" onClick={() => window.location.reload()}>
                    <i className="fas fa-sync-alt me-2"></i> Check Status
                </button>
            </div>
        </div>
    );
};

export default MaintenancePage;