import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Layout } from '../components/Layout';
import { Plus, Github, ExternalLink, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newProject, setNewProject] = useState({ name: '', repo_url: '', provider: 'github', token: '' });
    const [modalLoading, setModalLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const response = await api.get('/tracker/projects/');
            setProjects(response.data.data);
        } catch (error) {
            console.error('Failed to fetch projects', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddProject = async (e) => {
        e.preventDefault();
        setModalLoading(true);
        try {
            // 1. Verify and add token
            const tokenResult = await api.post('/tracker/tokens/verify/', {
                provider: newProject.provider,
                token: newProject.token
            });

            const git_token_id = tokenResult.data.data.token_id;

            // 2. Create project
            await api.post('/tracker/projects/', {
                name: newProject.name,
                repo_url: newProject.repo_url,
                provider: newProject.provider,
                git_token_id: git_token_id
            });

            setShowAddModal(false);
            setNewProject({ name: '', repo_url: '', provider: 'github', token: '' });
            fetchProjects();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to add project');
        } finally {
            setModalLoading(false);
        }
    };

    return (
        <Layout title="Dashboard">
            <div className="container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                    <div>
                        <h1 style={{ fontSize: '2.25rem', fontWeight: 700 }}>Projects</h1>
                        <p style={{ color: 'var(--text-secondary)' }}>Track and manage your connected repositories.</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                        <Plus size={20} /> Add Project
                    </button>
                </div>

                {loading ? (
                    <div>Loading projects...</div>
                ) : projects.length === 0 ? (
                    <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
                        <div style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>No projects found.</div>
                        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                            Connect your first repository
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                        {projects.map((project) => (
                            <div
                                key={project.id}
                                className="glass-panel card"
                                onClick={() => navigate(`/projects/${project.id}`)}
                                style={{ cursor: 'pointer' }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                    <div style={{ padding: '0.75rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '12px' }}>
                                        <Github size={24} color="var(--text-secondary)" />
                                    </div>
                                    <ExternalLink size={18} color="var(--text-secondary)" />
                                </div>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{project.name}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {project.repo_url}
                                </p>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span className="badge badge-open">Active</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                        <RefreshCw size={14} /> Synced just now
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {showAddModal && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                    }}>
                        <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem' }}>
                            <h2 style={{ marginBottom: '1.5rem' }}>Add New Project</h2>
                            <form onSubmit={handleAddProject}>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Project Name</label>
                                    <input
                                        className="input-field"
                                        value={newProject.name}
                                        onChange={e => setNewProject({ ...newProject, name: e.target.value })}
                                        placeholder="e.g. My Awesome App"
                                        required
                                    />
                                </div>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Repository URL</label>
                                    <input
                                        className="input-field"
                                        value={newProject.repo_url}
                                        onChange={e => setNewProject({ ...newProject, repo_url: e.target.value })}
                                        placeholder="https://github.com/user/repo"
                                        required
                                    />
                                </div>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>GitHub Access Token</label>
                                    <input
                                        type="password"
                                        className="input-field"
                                        value={newProject.token}
                                        onChange={e => setNewProject({ ...newProject, token: e.target.value })}
                                        placeholder="ghp_xxxxxxxxxxxx"
                                        required
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                                    <button type="button" className="btn" style={{ flex: 1, background: 'rgba(255,255,255,0.05)' }} onClick={() => setShowAddModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={modalLoading}>
                                        {modalLoading ? 'Verifying...' : 'Connect Project'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default Dashboard;
