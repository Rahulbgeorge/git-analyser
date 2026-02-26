import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Layout } from '../components/Layout';
import {
    ArrowLeft,
    RefreshCw,
    Clock,
    AlertCircle,
    ChevronRight,
    MessageSquare
} from 'lucide-react';

const ProjectDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);

    useEffect(() => {
        fetchIssues();
    }, [id]);

    const fetchIssues = async () => {
        try {
            const response = await api.get(`/tracker/projects/${id}/issues/`);
            setIssues(response.data.data);
        } catch (error) {
            console.error('Failed to fetch issues', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSync = async () => {
        setSyncing(true);
        try {
            await api.post(`/tracker/projects/${id}/issues/`);
            // Sync is async on backend (celery), so we just notify
            alert('Sync triggered! Issues will appear shortly.');
            setTimeout(fetchIssues, 2000); // Polling once for demo
        } catch (error) {
            console.error('Sync failed', error);
        } finally {
            setSyncing(false);
        }
    };

    return (
        <Layout title={`Project #${id}`}>
            <div className="container">
                <div style={{ marginBottom: '2rem' }}>
                    <button
                        onClick={() => navigate('/dashboard')}
                        style={{
                            background: 'transparent', border: 'none', color: 'var(--text-secondary)',
                            display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
                            marginBottom: '1.5rem', fontSize: '0.95rem'
                        }}
                    >
                        <ArrowLeft size={18} /> Back to Dashboard
                    </button>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                        <div>
                            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Issues</h1>
                            <p style={{ color: 'var(--text-secondary)' }}>Showing {issues.length} active issues for this project.</p>
                        </div>
                        <button
                            className="btn"
                            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)' }}
                            onClick={handleSync}
                            disabled={syncing}
                        >
                            <RefreshCw size={18} className={syncing ? 'spin' : ''} /> {syncing ? 'Syncing...' : 'Sync Now'}
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem' }}>Loading issues...</div>
                ) : issues.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
                        <div style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>No issues found for this project.</div>
                        <button className="btn btn-primary" onClick={handleSync}>
                            Synchronize Issues
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {issues.map((issue) => (
                            <div
                                key={issue.id}
                                className="glass-panel card"
                                style={{ padding: '1.25rem', cursor: 'pointer' }}
                                onClick={() => navigate(`/projects/${id}/issues/${issue.id}`, { state: { issue } })}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                    <div style={{
                                        width: '44px', height: '44px', borderRadius: '12px',
                                        background: issue.status === 'open' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                        display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center'
                                    }}>
                                        <AlertCircle size={22} color={issue.status === 'open' ? 'var(--success-color)' : 'var(--error-color)'} />
                                    </div>

                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>#{issue.git_number}</span>
                                            <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{issue.title}</h4>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Clock size={14} /> {issue.author_name ? `by ${issue.author_name}` : 'Updated 2h ago'}
                                            </span>
                                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                {issue.labels && issue.labels.map(label => (
                                                    <span
                                                        key={label.id || label.name}
                                                        style={{
                                                            background: `#${label.color}33` || 'rgba(59, 130, 246, 0.1)',
                                                            color: `#${label.color}` || 'var(--primary-color)',
                                                            padding: '2px 8px',
                                                            borderRadius: '12px',
                                                            fontSize: '0.75rem',
                                                            border: `1px solid #${label.color}66`
                                                        }}
                                                    >
                                                        {label.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <span className={`badge badge-${issue.status}`}>{issue.status}</span>
                                        <button style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                            <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
        </Layout>
    );
};

export default ProjectDetails;
