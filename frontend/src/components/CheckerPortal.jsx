import React, { useState, useEffect } from 'react';
import { getPendingRequests, approveRequest, rejectRequest } from '../api';

const CheckerPortal = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const { data } = await getPendingRequests();
            setRequests(data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch pending requests. Make sure the backend is running and DB is connected.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const handleAction = async (id, action) => {
        try {
            if (action === 'approve') {
                await approveRequest(id);
            } else {
                await rejectRequest(id);
            }
            fetchRequests(); // Refresh the list
        } catch (err) {
            console.error(err);
            alert(`Failed to ${action} request.`);
        }
    };

    if (loading) return <div className="glass-panel" style={{textAlign: 'center'}}>Loading pending requests...</div>;
    
    if (error) return <div className="glass-panel" style={{textAlign: 'center', color: '#ef4444'}}>{error}</div>;

    if (requests.length === 0) return (
        <div className="glass-panel" style={{textAlign: 'center'}}>
            <h2>No pending requests</h2>
            <p className="subtitle" style={{marginBottom: 0}}>You're all caught up!</p>
        </div>
    );

    return (
        <div className="checker-list">
            {requests.map(req => (
                <div key={req.id} className="request-card">
                    <div className="card-header">
                        <div>
                            <h3 style={{fontSize: '1.25rem', marginBottom: '0.25rem'}}>{req.customer_id} Name Change</h3>
                            <div style={{fontSize: '0.85rem', color: 'var(--text-muted)'}}>
                                Submitted: {new Date(req.created_at).toLocaleString()}
                            </div>
                        </div>
                        <div className={`score-badge ${req.confidence_score < 80 ? 'low' : ''}`}>
                            {req.confidence_score}% Match
                        </div>
                    </div>
                    
                    <div className="card-body">
                        <div className="data-group">
                            <h4>Input Form Data</h4>
                            <div style={{marginBottom: '0.5rem'}}>
                                <span style={{color: 'var(--text-muted)', fontSize: '0.9rem'}}>Current Name: </span> 
                                <strong>{req.old_name}</strong>
                            </div>
                            <div>
                                <span style={{color: 'var(--text-muted)', fontSize: '0.9rem'}}>New Name: </span> 
                                <strong>{req.new_name}</strong>
                            </div>
                        </div>
                        
                        <div className="data-group">
                            <h4>AI Extracted Data</h4>
                            <div style={{marginBottom: '0.5rem'}}>
                                <span style={{color: 'var(--text-muted)', fontSize: '0.9rem'}}>Old Name: </span> 
                                <strong>{req.extracted_old_name}</strong>
                            </div>
                            <div>
                                <span style={{color: 'var(--text-muted)', fontSize: '0.9rem'}}>New Name: </span> 
                                <strong>{req.extracted_new_name}</strong>
                            </div>
                        </div>
                    </div>

                    <div className="ai-summary">
                        <strong>AI Summary:</strong> {req.summary}
                    </div>

                    <div className="card-actions">
                        <button className="btn-reject" onClick={() => handleAction(req.id, 'reject')}>Reject</button>
                        <button className="btn-approve" onClick={() => handleAction(req.id, 'approve')}>Approve Update</button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default CheckerPortal;
