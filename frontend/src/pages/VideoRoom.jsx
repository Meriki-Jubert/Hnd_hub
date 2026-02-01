import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';

const VideoRoom = () => {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const jitsiContainerRef = useRef(null);
    const heartbeatIntervalRef = useRef(null);
    const [jitsiApi, setJitsiApi] = useState(null);

    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [canJoin, setCanJoin] = useState(false);
    const [showHostNote, setShowHostNote] = useState(true);

    useEffect(() => {
        return () => {
            if (heartbeatIntervalRef.current) {
                clearInterval(heartbeatIntervalRef.current);
            }
            if (jitsiApi) {
                jitsiApi.dispose();
            }
        };
    }, [jitsiApi]);

    useEffect(() => {
        const checkSessionTime = async () => {
            try {
                const response = await fetch(`http://localhost:8000/api/sessions/get_by_room.php?room_id=${roomId}`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch session details");
                }

                const now = new Date();
                const startTime = new Date(`${data.session_date}T${data.start_time}`);
                const endTime = new Date(`${data.session_date}T${data.end_time}`);

                // Allow 10 minutes before start
                const allowedEntryTime = new Date(startTime.getTime() - 10 * 60000);

                if (now < allowedEntryTime) {
                    setError(`Session has not started yet. You can join 10 minutes before ${data.start_time}.`);
                } else if (now > endTime) {
                    setError("Session has expired.");
                } else {
                    // Time is valid
                    setCanJoin(true);
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (user.id && roomId) {
            checkSessionTime();
        } else {
            navigate('/login');
        }
    }, [roomId, user.id, navigate]);

    useEffect(() => {
        if (canJoin && !loading && jitsiContainerRef.current && !jitsiApi) {
            const handleVideoConferenceLeft = () => {
                // Optional: Ask for confirmation or just redirect
                // For now, we'll just log it and NOT redirect automatically to prevent issues during login
                console.log("Video conference left");
                
                // DECISION: Disable auto-redirect. Let user click "Go Back" or "End Session" manually.
                if (window.confirm("You have left the conference. Do you want to return to the dashboard?")) {
                    if (user.role === 'tutor') {
                        navigate('/tutor/sessions');
                    } else {
                        navigate('/student/sessions');
                    }
                }
            };

            const initializeJitsi = () => {
                const domain = 'meet.jit.si';
                const options = {
                    roomName: `HNDHub-${roomId}`,
                    width: '100%',
                    height: '100%',
                    parentNode: jitsiContainerRef.current,
                    userInfo: {
                        displayName: `${user.first_name} ${user.last_name}`,
                        email: user.email
                    },
                    configOverwrite: {
                        startWithAudioMuted: true,
                        startWithVideoMuted: true,
                        prejoinPageEnabled: false,
                        enableLobby: false,
                    },
                    interfaceConfigOverwrite: {
                        TOOLBAR_BUTTONS: [
                            'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
                            'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
                            'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
                            'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
                            'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone',
                            'security'
                        ],
                        HIDE_INVITE_MORE_HEADER: true,
                    }
                };

                const api = new window.JitsiMeetExternalAPI(domain, options);
                setJitsiApi(api);

                // Start Heartbeat
                const sendHeartbeat = () => {
                    const token = localStorage.getItem('token');
                    if (token) {
                        fetch(`${API_BASE_URL}/sessions/heartbeat.php`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({ room_id: roomId })
                        }).then(res => res.json())
                          .then(data => console.log('Heartbeat:', data.message))
                          .catch(err => console.error('Heartbeat failed:', err));
                    }
                };
                
                // Send immediately then every 30s
                sendHeartbeat();
                heartbeatIntervalRef.current = setInterval(sendHeartbeat, 30000);

                api.addEventListeners({
                    videoConferenceLeft: handleVideoConferenceLeft,
                });
            };

            if (window.JitsiMeetExternalAPI) {
                initializeJitsi();
            } else {
                console.error("Jitsi Meet API script not loaded");
            }
        }
    }, [canJoin, loading, roomId, user, navigate, jitsiApi]);

    const initials = user.first_name ? (user.first_name[0] + (user.last_name ? user.last_name[0] : '')).toUpperCase() : 'ME';
    const displayUser = { ...user, name: `${user.first_name} ${user.last_name}`, initials };

    if (loading) {
        return (
            <Layout role={user.role} title="Video Room" user={displayUser}>
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
                    <div className="spinner-border text-primary"></div>
                </div>
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout role={user.role} title="Video Room" user={displayUser}>
                <div className="d-flex flex-column justify-content-center align-items-center text-center" style={{ minHeight: '80vh' }}>
                    <div className="glass-card p-5">
                        <i className="fas fa-lock fa-3x text-warning mb-4"></i>
                        <h3 className="fw-bold mb-3">Room Locked</h3>
                        <p className="text-white-50 mb-4">{error}</p>
                        <button className="glass-btn" onClick={() => navigate(-1)}>
                            Go Back
                        </button>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout role={user.role} title="Video Room" user={displayUser}>
            <div className="glass-card h-100 p-0 overflow-hidden" style={{ minHeight: '80vh', position: 'relative' }}>
                {user.role === 'tutor' && showHostNote && (
                    <div className="alert alert-info m-2 alert-dismissible fade show" role="alert" style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, opacity: 0.9 }}>
                        <i className="fas fa-info-circle me-2"></i>
                        <strong>Host Note:</strong> If you see "Waiting for moderator", please click "I am the host" and log in with any account to start the meeting.
                        <button type="button" className="btn-close" onClick={() => setShowHostNote(false)} aria-label="Close"></button>
                    </div>
                )}
                <div ref={jitsiContainerRef} style={{ width: '100%', height: '100%', minHeight: '80vh' }} />
            </div>
        </Layout>
    );
};

export default VideoRoom;
