import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './AdminDashboard.css';

function AdminDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

    useEffect(() => {
        let storedUser = null;

        try {
            storedUser = JSON.parse(localStorage.getItem('user'));
        } catch {
            storedUser = null;
        }

        const token = localStorage.getItem('token');

        if (!token || !storedUser || storedUser.role !== 'admin') {
            navigate('/login', { replace: true });
            return;
        }

        setUser(storedUser);
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (!user) {
        return null;
    }

    return (
        <div className="admin-layout">

            {/* Sidebar */}
            <aside className="admin-sidebar">

                <div className="sidebar-brand">
                    <div className="brand-icon">G</div>
                    <div>
                        <h2>Gradious</h2>
                        <span>Careers Portal</span>
                    </div>
                </div>

                <div className="sidebar-section">
                    <p className="sidebar-label">MAIN MENU</p>

                    <Link to="/admin" className="sidebar-link active">
                        <span>▦</span> Dashboard
                    </Link>

                    <Link to="/admin/jobs" className="sidebar-link">
                        <span>💼</span> Manage Jobs
                    </Link>

                    <Link to="/admin/applications" className="sidebar-link">
                        <span>📄</span> Applications
                    </Link>

                    <Link to="/jobs" className="sidebar-link">
                        <span>🌐</span> Careers Page
                    </Link>
                </div>

                <div className="sidebar-bottom">
                    <div className="sidebar-admin">
                        <div className="admin-avatar">
                            {user.full_name?.charAt(0).toUpperCase()}
                        </div>

                        <div className="sidebar-admin-info">
                            <strong>{user.full_name}</strong>
                            <span>Administrator</span>
                        </div>
                    </div>

                    <button
                        className="sidebar-logout"
                        onClick={handleLogout}
                    >
                        ↪ Logout
                    </button>
                </div>

            </aside>

            {/* Main Content */}
            <main className="admin-main">

                {/* Top Header */}
                <header className="admin-topbar">
                    <div>
                        <h2>Dashboard</h2>
                        <p>Manage your recruitment activities</p>
                    </div>

                    <div className="topbar-profile">
                        <div className="profile-avatar">
                            {user.full_name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{user.full_name}</strong>
                            <span>Administrator</span>
                        </div>
                    </div>
                </header>

                {/* Welcome Section */}
                <section className="admin-welcome">
                    <div>
                        <p className="welcome-tag">ADMINISTRATION</p>
                        <h1>Welcome back, {user.full_name}!</h1>
                        <p>
                            Manage job postings and review candidate
                            applications from your dashboard.
                        </p>
                    </div>

                    <div className="welcome-icon">👋</div>
                </section>

                {/* Management Cards */}
                <section className="admin-section">

                    <div className="section-heading">
                        <h2>Management Overview</h2>
                        <p>Access your portal management sections</p>
                    </div>

                    <div className="admin-card-grid">

                        <div className="management-card">
                            <div className="management-icon jobs-icon">
                                💼
                            </div>

                            <h3>Job Management</h3>

                            <p>
                                Create, update and manage job
                                opportunities.
                            </p>

                            <button
                                onClick={() => navigate('/admin/jobs')}
                            >
                                Manage Jobs →
                            </button>
                        </div>

                        <div className="management-card">
                            <div className="management-icon applications-icon">
                                📄
                            </div>

                            <h3>Applications</h3>

                            <p>
                                Review candidate applications and
                                applicant details.
                            </p>

                            <button
                                onClick={() => navigate('/admin/applications')}
                            >
                                View Applications →
                            </button>
                        </div>

                        <div className="management-card">
                            <div className="management-icon careers-icon">
                                🌐
                            </div>

                            <h3>Careers Website</h3>

                            <p>
                                Visit the public careers portal
                                and explore available jobs.
                            </p>

                            <button
                                onClick={() => navigate('/jobs')}
                            >
                                Visit Website →
                            </button>
                        </div>

                    </div>

                </section>

                {/* Quick Actions */}
                <section className="quick-actions">

                    <div className="section-heading">
                        <h2>Quick Actions</h2>
                        <p>Frequently used administration options</p>
                    </div>

                    <div className="quick-action-list">

                        <button onClick={() => navigate('/admin/jobs')}>
                            <span>＋</span>
                            Create or Manage Jobs
                        </button>

                        <button onClick={() => navigate('/admin/applications')}>
                            <span>↗</span>
                            Review Applications
                        </button>

                        <button onClick={() => navigate('/jobs')}>
                            <span>◎</span>
                            View Careers Portal
                        </button>

                    </div>

                </section>

                {/* Footer */}
                <footer className="admin-footer">
                    © 2026 Gradious Careers Portal. All rights reserved.
                </footer>

            </main>

        </div>
    );
}

export default AdminDashboard;