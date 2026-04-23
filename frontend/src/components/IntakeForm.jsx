import React, { useState } from 'react';
import { submitRequest } from '../api';

const IntakeForm = () => {
    const [formData, setFormData] = useState({
        customerId: '',
        oldName: '',
        newName: ''
    });
    const [file, setFile] = useState(null);
    const [status, setStatus] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: 'loading', msg: 'Processing with AI...' });

        const data = new FormData();
        data.append('customerId', formData.customerId);
        data.append('oldName', formData.oldName);
        data.append('newName', formData.newName);
        if (file) {
            data.append('file', file);
        }

        try {
            await submitRequest(data);
            setStatus({ type: 'success', msg: 'Request submitted successfully! Awaiting Checker review.' });
            setFormData({ customerId: '', oldName: '', newName: '' });
            setFile(null);
        } catch (error) {
            console.error(error);
            setStatus({ type: 'error', msg: 'Failed to submit request.' });
        }
    };

    return (
        <div className="glass-panel">
            <h2>Name Change Request</h2>
            <p className="subtitle">Upload documentation for AI verification</p>
            
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Customer ID</label>
                    <input 
                        type="text" 
                        name="customerId" 
                        className="form-control" 
                        value={formData.customerId} 
                        onChange={handleChange} 
                        required 
                        placeholder="e.g. CUST-12345"
                    />
                </div>
                
                <div className="form-group">
                    <label>Current Reg. Name (Old Name)</label>
                    <input 
                        type="text" 
                        name="oldName" 
                        className="form-control" 
                        value={formData.oldName} 
                        onChange={handleChange} 
                        required 
                        placeholder="e.g. Jane Doe"
                    />
                </div>
                
                <div className="form-group">
                    <label>Requested Name (New Name)</label>
                    <input 
                        type="text" 
                        name="newName" 
                        className="form-control" 
                        value={formData.newName} 
                        onChange={handleChange} 
                        required 
                        placeholder="e.g. Jane Smith"
                    />
                </div>
                
                <div className="form-group">
                    <label>Supporting Document (Marriage Cert/Deed Poll)</label>
                    <input 
                        type="file" 
                        className="form-control" 
                        onChange={handleFileChange} 
                        required 
                    />
                </div>

                {status && (
                    <div style={{ marginTop: '1rem', color: status.type === 'error' ? '#ef4444' : status.type === 'success' ? '#10b981' : '#6366f1' }}>
                        {status.msg}
                    </div>
                )}
                
                <button type="submit" className="btn-primary" disabled={status?.type === 'loading'}>
                    {status?.type === 'loading' ? 'Processing...' : 'Submit Request'}
                </button>
            </form>
        </div>
    );
};

export default IntakeForm;
