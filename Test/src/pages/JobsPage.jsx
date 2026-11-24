import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './Jobs.css';

function JobsPage() {
    const [jobs, setJobs] = useState([]);
    const [search, setSearch] = useState('');
    const [location, setLocation] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetch('http://https://interview-management-system-production-f88c36ce.up.railway.app/api/jobs')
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

    const filteredJobs = jobs.filter((job) => {
        return (
            job.title.toLowerCase().includes(search.toLowerCase()) &&
            job.location.toLowerCase().includes(location.toLowerCase())
        );
    });

    return (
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
    );
}

export default JobsPage;