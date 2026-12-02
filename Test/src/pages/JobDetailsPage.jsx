import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './AdminDashboard.css';
import './JobDetails.css';

const API_URL = 'https://gradious-careers-portal-production-034fe885.up.railway.app';

function JobDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [user, setUser] = useState(null);

    useEffect(() => {
        let storedUser = null;

        try {
            storedUser = JSON.parse(localStorage.getItem('user'));
        } catch {
            storedUser = null;
        }

        const token = localStorage.getItem('token');

        if (storedUser?.role === 'admin' && token) {
            setUser(storedUser);
        }
    }, []);

    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const response = await fetch(`${API_URL}/api/jobs/${id}`);

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to fetch job details');
                }

                setJob(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchJob();
    }, [id]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const renderJobContent = () => {
        if (loading) {
            return (
                <div className="job-not-found">
                    <h2>Loading job details...</h2>
                </div>
            );
        }

        if (error || !job) {
            return (
                <div className="job-not-found">
                    <h2>{error || 'Job Not Found'}</h2>
                    <Link to="/jobs">Back to Jobs</Link>
                </div>
            );
        }

        return (
            <div className="job-details-container">

                <div className="job-details-header">

                    <div className="job-company-logo">
                        {job.company?.charAt(0) || 'G'}
                    </div>

                    <h1>{job.title}</h1>
                    <p>{job.company}</p>

                    <div className="job-meta">
                        <span>📍 {job.location}</span>
                        <span>💼 {job.job_type}</span>
                        <span>Experience: {job.experience}</span>
                        <span>Salary: {job.salary}</span>
                    </div>

                    {!isAdmin && (
                        <Link
                            to={`/apply/${job.id}`}
                            state={{ from: `/apply/${job.id}` }}
                            className="details-apply-btn"
                        >
                            Apply Now
                        </Link>
                    )}

                    {isAdmin && (
                        <div className="admin-preview-label">
                            Admin Job Preview
                        </div>
                    )}

                </div>

                <div className="job-information">

                    <section className="job-info-section">
                        <h2>Job Description</h2>
                        <p>{job.description}</p>
                    </section>

                    <Link to="/jobs" className="back-jobs-link">
                        ← Back to {isAdmin ? 'Careers Page' : 'All Jobs'}
                    </Link>

                </div>

            </div>
        );
    };

    // Admin View
    if (isAdmin) {
        return (
            <div className="admin-layout">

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

                        <Link to="/admin" className="sidebar-link">
                            <span>▦</span> Dashboard
                        </Link>

                        <Link to="/admin/jobs" className="sidebar-link">
                            <span>💼</span> Manage Jobs
                        </Link>

                        <Link to="/admin/applications" className="sidebar-link">
                            <span>📄</span> Applications
                        </Link>

                        <Link to="/jobs" className="sidebar-link active">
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

                <main className="admin-main">

                    <header className="admin-topbar">

                        <div>
                            <h2>Job Details</h2>
                            <p>Preview job information available to candidates</p>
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

                    <section className="admin-job-details-content">
                        {renderJobContent()}
                    </section>

                    <footer className="admin-footer">
                        © 2026 Gradious Careers Portal. All rights reserved.
                    </footer>

                </main>

            </div>
        );
    }

    // Candidate View
    return (
        <div className="job-details-page">

            <Navbar />

            {renderJobContent()}

        </div>
    );
}

export default JobDetailsPage;