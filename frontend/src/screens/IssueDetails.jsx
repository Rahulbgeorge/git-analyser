import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { Layout } from '../components/Layout';
import {
    ArrowLeft,
    Send,
    User,
    Clock,
    Tag,
    MessageSquare,
    CheckCircle,
    Circle,
    Eye,
    Edit3,
    Terminal,
    Plus,
    X
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const IssueDetails = () => {
    const { id: projectId, issueId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [issue, setIssue] = useState(location.state?.issue || null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [previewMode, setPreviewMode] = useState(false);
    const [availableLabels, setAvailableLabels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [labelLoading, setLabelLoading] = useState(false);

    useEffect(() => {
        if (!issue) {
            fetchIssue();
        }
        fetchComments();
        fetchAvailableLabels();
    }, [issueId]);

    const fetchIssue = async () => {
        try {
            // This endpoint might not exist yet but good to have
            const response = await api.get(`/tracker/projects/${projectId}/issues/`);
            const found = response.data.data.find(i => i.id === parseInt(issueId));
            setIssue(found);
        } catch (error) {
            console.error('Failed to fetch issue', error);
        }
    };

    const fetchComments = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/tracker/issues/${issueId}/comments/`);
            setComments(response.data.data);
        } catch (error) {
            console.error('Failed to fetch comments', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAvailableLabels = async () => {
        try {
            const response = await api.get(`/tracker/projects/${projectId}/labels/`);
            setAvailableLabels(response.data.data);
        } catch (error) {
            console.error('Failed to fetch project labels', error);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setSubmitting(true);
        try {
            const response = await api.post(`/tracker/issues/${issueId}/comments/`, {
                content: newComment
            });
            setComments([...comments, response.data.data]);
            setNewComment('');
        } catch (error) {
            alert('Failed to post comment: ' + (error.response?.data?.message || error.message));
        } finally {
            setSubmitting(false);
        }
    };

    const handleAddLabel = async (labelName) => {
        setLabelLoading(true);
        try {
            const response = await api.post(`/tracker/issues/${issueId}/labels/`, { name: labelName });
            setIssue({
                ...issue,
                labels: [...issue.labels, response.data.data]
            });
        } catch (error) {
            alert('Failed to add label: ' + (error.response?.data?.message || error.message));
        } finally {
            setLabelLoading(false);
        }
    };

    const handleRemoveLabel = async (labelName) => {
        setLabelLoading(true);
        try {
            await api.delete(`/tracker/issues/${issueId}/labels/`, { data: { name: labelName } });
            setIssue({
                ...issue,
                labels: issue.labels.filter(l => l.name !== labelName)
            });
        } catch (error) {
            alert('Failed to remove label: ' + (error.response?.data?.message || error.message));
        } finally {
            setLabelLoading(false);
        }
    };

    if (!issue && !loading) return <Layout>Issue not found</Layout>;

    return (
        <Layout title={issue ? `Issue #${issue.git_number}` : 'Loading...'}>
            <div className="container">
                <button
                    onClick={() => navigate(`/projects/${projectId}`)}
                    style={{
                        background: 'transparent', border: 'none', color: 'var(--text-secondary)',
                        display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
                        marginBottom: '1.5rem', fontSize: '0.95rem'
                    }}
                >
                    <ArrowLeft size={18} /> Back to Issues
                </button>

                {issue && (
                    <div style={{ marginBottom: '3rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                                    <span className={`badge badge-${issue.status}`} style={{ fontSize: '0.9rem', padding: '4px 12px' }}>
                                        {issue.status === 'open' ? <Circle size={14} /> : <CheckCircle size={14} />}
                                        <span style={{ marginLeft: '6px' }}>{issue.status.toUpperCase()}</span>
                                    </span>
                                    <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>#{issue.git_number}</span>
                                </div>
                                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem', lineHeight: 1.2 }}>{issue.title}</h1>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <User size={16} />
                                        </div>
                                        <span>Opened by <strong>{issue.author_name || 'unknown'}</strong></span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Clock size={16} />
                                        <span>2 hours ago</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <MessageSquare size={16} />
                                        <span>{comments.length} comments</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', marginBottom: '2rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            {issue.labels && issue.labels.map(label => (
                                <span
                                    key={label.id}
                                    style={{
                                        background: `#${label.color}33`,
                                        color: `#${label.color}`,
                                        padding: '4px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.85rem',
                                        fontWeight: 600,
                                        border: `1px solid #${label.color}66`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    <Tag size={12} /> {label.name}
                                    <button
                                        onClick={() => handleRemoveLabel(label.name)}
                                        disabled={labelLoading}
                                        style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', padding: '0', marginLeft: '4px' }}
                                    >
                                        <X size={14} />
                                    </button>
                                </span>
                            ))}

                            <div style={{ position: 'relative' }}>
                                <select
                                    onChange={(e) => {
                                        if (e.target.value) {
                                            handleAddLabel(e.target.value);
                                            e.target.value = '';
                                        }
                                    }}
                                    disabled={labelLoading}
                                    style={{
                                        background: 'rgba(255,255,255,0.05)',
                                        border: '1px dashed var(--border-color)',
                                        color: 'var(--text-secondary)',
                                        padding: '4px 12px',
                                        borderRadius: '20px',
                                        fontSize: '0.85rem',
                                        cursor: 'pointer',
                                        outline: 'none'
                                    }}
                                >
                                    <option value="">+ Add Label</option>
                                    {availableLabels
                                        .filter(al => !issue.labels.some(il => il.name === al.name))
                                        .map(label => (
                                            <option key={label.id} value={label.name}>
                                                {label.name}
                                            </option>
                                        ))}
                                </select>
                            </div>
                        </div>

                        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '3rem' }}>
                            <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Description
                            </div>
                            <div className="markdown-content">
                                {issue.description ? (
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{issue.description}</ReactMarkdown>
                                ) : (
                                    <em style={{ color: 'var(--text-secondary)' }}>No description provided.</em>
                                )}
                            </div>
                        </div>

                        <div style={{ marginTop: '4rem' }}>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '2rem' }}>Activity</h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {loading && comments.length === 0 ? (
                                    <div style={{ color: 'var(--text-secondary)' }}>Loading comments...</div>
                                ) : comments.length === 0 ? (
                                    <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        No comments yet. Be the first to start the conversation!
                                    </div>
                                ) : (
                                    comments.map((comment) => (
                                        <div key={comment.id} style={{ display: 'flex', gap: '1.5rem' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                <User size={20} />
                                            </div>
                                            <div className="glass-panel" style={{ flex: 1, padding: '1.25rem' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                                                    <span style={{ fontWeight: 700 }}>{comment.author_name}</span>
                                                    <span style={{ color: 'var(--text-secondary)' }}>{new Date(comment.created_at).toLocaleDateString()}</span>
                                                </div>
                                                <div className="markdown-content" style={{ fontSize: '1rem', lineHeight: 1.6 }}>
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{comment.content}</ReactMarkdown>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div style={{ marginTop: '3rem', display: 'flex', gap: '1.5rem' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 700 }}>
                                    ME
                                </div>
                                <form onSubmit={handleAddComment} style={{ flex: 1 }}>
                                    <div className="glass-panel" style={{ padding: '4px', display: 'flex', flexDirection: 'column' }}>
                                        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', padding: '0 0.5rem' }}>
                                            <button
                                                type="button"
                                                onClick={() => setPreviewMode(false)}
                                                style={{
                                                    padding: '0.75rem 1.25rem',
                                                    background: !previewMode ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                                                    border: 'none',
                                                    color: !previewMode ? 'var(--primary-color)' : 'var(--text-secondary)',
                                                    fontSize: '0.85rem',
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    borderBottom: !previewMode ? '2px solid var(--primary-color)' : 'none'
                                                }}
                                            >
                                                <Edit3 size={14} /> Write
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setPreviewMode(true)}
                                                style={{
                                                    padding: '0.75rem 1.25rem',
                                                    background: previewMode ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                                                    border: 'none',
                                                    color: previewMode ? 'var(--primary-color)' : 'var(--text-secondary)',
                                                    fontSize: '0.85rem',
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    borderBottom: previewMode ? '2px solid var(--primary-color)' : 'none'
                                                }}
                                            >
                                                <Eye size={14} /> Preview
                                            </button>
                                        </div>

                                        {!previewMode ? (
                                            <textarea
                                                placeholder="Leave a comment..."
                                                value={newComment}
                                                onChange={(e) => setNewComment(e.target.value)}
                                                style={{
                                                    background: 'transparent', border: 'none', color: 'white',
                                                    padding: '1.25rem', outline: 'none', minHeight: '160px',
                                                    resize: 'vertical', fontSize: '1rem', fontFamily: 'inherit'
                                                }}
                                            />
                                        ) : (
                                            <div
                                                className="markdown-content"
                                                style={{
                                                    padding: '1.25rem',
                                                    minHeight: '160px',
                                                    background: 'rgba(255,255,255,0.02)',
                                                    color: newComment ? 'var(--text-primary)' : 'var(--text-secondary)'
                                                }}
                                            >
                                                {newComment ? (
                                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{newComment}</ReactMarkdown>
                                                ) : (
                                                    <em>Nothing to preview.</em>
                                                )}
                                            </div>
                                        )}

                                        <div style={{ padding: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
                                            <button
                                                type="submit"
                                                className="btn btn-primary"
                                                disabled={submitting || !newComment.trim()}
                                                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                                            >
                                                {submitting ? 'Posting...' : 'Post Comment'} <Send size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                        Markdown is supported. Comments are synced directly to the Git provider.
                                    </p>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default IssueDetails;
