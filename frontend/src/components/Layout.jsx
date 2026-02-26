import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Settings,
    LogOut,
    Github,
    Search,
    User
} from 'lucide-react';

export const Layout = ({ children, title }) => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="app-layout">
            {/* Sidebar */}
            <aside style={{
                background: 'var(--surface-color)',
                borderRight: '1px solid var(--border-color)',
                padding: '2rem 1.5rem',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '3rem', padding: '0 0.5rem' }}>
                    <div style={{ padding: '8px', background: 'var(--primary-color)', borderRadius: '10px' }}>
                        <Github size={24} color="white" />
                    </div>
                    <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.5px' }}>GitTracker</span>
                </div>

                <nav style={{ flex: 1 }}>
                    <NavLink
                        to="/dashboard"
                        style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '0.75rem 1rem',
                            borderRadius: '12px',
                            color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                            background: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                            textDecoration: 'none',
                            fontWeight: isActive ? 600 : 400,
                            marginBottom: '0.5rem',
                            transition: 'all 0.2s ease'
                        })}
                    >
                        <LayoutDashboard size={20} /> Dashboard
                    </NavLink>
                    <NavLink
                        to="/settings"
                        style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '0.75rem 1rem',
                            borderRadius: '12px',
                            color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                            background: isActive ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                            textDecoration: 'none',
                            fontWeight: isActive ? 600 : 400,
                            transition: 'all 0.2s ease'
                        })}
                    >
                        <Settings size={20} /> Settings
                    </NavLink>
                </nav>

                <button
                    onClick={handleLogout}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '0.75rem 1rem',
                        borderRadius: '12px',
                        color: 'var(--error-color)',
                        background: 'transparent',
                        border: 'none',
                        fontWeight: 500,
                        cursor: 'pointer',
                        marginTop: 'auto'
                    }}
                >
                    <LogOut size={20} /> Logout
                </button>
            </aside>

            {/* Main Content */}
            <main style={{ overflowY: 'auto', background: 'var(--bg-color)' }}>
                <header style={{
                    padding: '1.25rem 2rem',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'rgba(5, 7, 10, 0.5)',
                    backdropFilter: 'blur(8px)',
                    position: 'sticky',
                    top: 0,
                    zIndex: 10
                }}>
                    <h2 style={{ fontSize: '1.25rem' }}>{title}</h2>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                        <div style={{ position: 'relative', width: '300px' }}>
                            <Search size={18} color="var(--text-secondary)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                            <input
                                className="input-field"
                                placeholder="Search issues..."
                                style={{ paddingLeft: '2.5rem', background: 'rgba(255,255,255,0.02)' }}
                            />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingLeft: '1.5rem', borderLeft: '1px solid var(--border-color)' }}>
                            <div style={{ fontSize: '0.85rem', textAlign: 'right' }}>
                                <div style={{ fontWeight: 600 }}>Rahul BG</div>
                                <div style={{ color: 'var(--text-secondary)' }}>Administrator</div>
                            </div>
                            <div style={{
                                width: '40px',
                                height: '40px',
                                background: 'rgba(59, 130, 246, 0.1)',
                                borderRadius: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <User size={20} color="var(--primary-color)" />
                            </div>
                        </div>
                    </div>
                </header>

                <section style={{ paddingBottom: '4rem' }}>
                    {children}
                </section>
            </main>
        </div>
    );
};
