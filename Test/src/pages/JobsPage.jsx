import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './AdminDashboard.css';
import './Jobs.css';

const API_URL = import.meta.env.VITE_API_URL;
function JobsPage() {
    const navigate = useNavigate();

    const [jobs, setJobs] = useState([]);
    const [search, setSearch] = useState('');
    const [location, setLocation] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [user, setUser] = useState(null);
    const [authChecked, setAuthChecked] = useState(false);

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

        setAuthChecked(true);
    }, []);

    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        fetch(`${API_URL}/api/jobs`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Failed to fetch jobs');
                }
                return response.json();
            })
            .then((data) => {
                setJobs(data);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const filteredJobs = jobs.filter((job) => {
        return (
            job.title.toLowerCase().includes(search.toLowerCase()) &&
            job.location.toLowerCase().includes(location.toLowerCase())
        );
    });

    if (!authChecked) {
        return null;
    }

    return (
        <>
            {isAdmin ? (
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
                                <h2>Careers Page</h2>
                                <p>Preview available job opportunities</p>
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

                        <section className="admin-careers-content">

                            <section className="jobs-header">
                                <h1>Explore Career Opportunities</h1>
                                <p>
                                    Preview the job opportunities available to candidates.
                                </p>

                                <div className="jobs-search">
                                    <input
                                        type="text"
                                        placeholder="Search job title..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                    />

                                    <input
                                        type="text"
                                        placeholder="Enter location..."
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                    />
                                </div>
                            </section>

                            <section className="jobs-list-section">

                                <div className="jobs-list-heading">
                                    <h2>Available Jobs</h2>
                                    <p>{filteredJobs.length} jobs found</p>
                                </div>

                                {loading ? (
                                    <p className="loading-message">Loading jobs...</p>
                                ) : error ? (
                                    <p className="error-message">{error}</p>
                                ) : (
                                    <div className="jobs-grid">

                                        {filteredJobs.length > 0 ? (
                                            filteredJobs.map((job) => (
                                                <div className="job-card" key={job.id}>

                                                    <div className="job-card-header">
                                                        <div className="company-logo">
                                                            {job.company.charAt(0)}
                                                        </div>

                                                        <span className="job-type">
                                                            {job.job_type}
                                                        </span>
                                                    </div>

                                                    <Link
                                                        to={`/jobs/${job.id}`}
                                                        className="job-title-link"
                                                    >
                                                        <h3>{job.title}</h3>
                                                    </Link>

                                                    <p className="company-name">
                                                        {job.company}
                                                    </p>

                                                    <div className="job-details">
                                                        <span>📍 {job.location}</span>
                                                        <span>💼 {job.experience}</span>
                                                        <span>💰 {job.salary}</span>
                                                    </div>

                                                    <Link
                                                        to={`/jobs/${job.id}`}
                                                        className="apply-btn"
                                                    >
                                                        View Details
                                                    </Link>

                                                </div>
                                            ))
                                        ) : (
                                            <div className="no-jobs">
                                                <h3>No jobs found</h3>
                                                <p>
                                                    Try searching with different keywords or locations.
                                                </p>
                                            </div>
                                        )}

                                    </div>
                                )}

                            </section>

                        </section>

                        <footer className="admin-footer">
                            © 2026 Gradious Careers Portal. All rights reserved.
                        </footer>

                    </main>
                </div>
            ) : (
                <div className="jobs-page">
                    <Navbar />

                    <section className="jobs-header">
                        <h1>Find Your Dream Job</h1>
                        <p>Explore opportunities and build your career with Gradious.</p>

                        <div className="jobs-search">
                            <input
                                type="text"
                                placeholder="Search job title..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            <input
                                type="text"
                                placeholder="Enter location..."
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                            />
                        </div>
                    </section>

                    <section className="jobs-list-section">
                        <div className="jobs-list-heading">
                            <h2>Available Jobs</h2>
                            <p>{filteredJobs.length} jobs found</p>
                        </div>

                        {loading ? (
                            <p className="loading-message">Loading jobs...</p>
                        ) : error ? (
                            <p className="error-message">{error}</p>
                        ) : (
                            <div className="jobs-grid">
                                {filteredJobs.length > 0 ? (
                                    filteredJobs.map((job) => (
                                        <div className="job-card" key={job.id}>
                                            <div className="job-card-header">
                                                <div className="company-logo">
                                                    {job.company.charAt(0)}
                                                </div>

                                                <span className="job-type">
                                                    {job.job_type}
                                                </span>
                                            </div>

                                            <Link
                                                to={`/jobs/${job.id}`}
                                                className="job-title-link"
                                            >
                                                <h3>{job.title}</h3>
                                            </Link>

                                            <p className="company-name">
                                                {job.company}
                                            </p>

                                            <div className="job-details">
                                                <span>📍 {job.location}</span>
                                                <span>💼 {job.experience}</span>
                                                <span>💰 {job.salary}</span>
                                            </div>

                                            <Link
                                                to={`/apply/${job.id}`}
                                                className="apply-btn"
                                            >
                                                Apply Now
                                            </Link>
                                        </div>
                                    ))
                                ) : (
                                    <div className="no-jobs">
                                        <h3>No jobs found</h3>
                                        <p>
                                            Try searching with different keywords or locations.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                </div>
            )}
        </>
    );
}

export default JobsPage;