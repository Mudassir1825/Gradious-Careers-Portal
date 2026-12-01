import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './JobDetails.css';

const API_URL = 'https://gradious-careers-portal-production-034fe885.up.railway.app';

function JobDetailsPage() {
    const { id } = useParams();

    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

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

    if (loading) {
        return (
            <div className="job-not-found">
                <Navbar />
                <h2>Loading job details...</h2>
            </div>
        );
    }

    if (error || !job) {
        return (
            <div className="job-not-found">
                <Navbar />
                <h2>{error || 'Job Not Found'}</h2>
                <Link to="/jobs">Back to Jobs</Link>
            </div>
        );
    }

    return (
        <div className="job-details-page">
            <Navbar />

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

                    <Link to={`/apply/${job.id}`} className="details-apply-btn">
                        Apply Now
                    </Link>
                </div>

                <div className="job-information">

                    <section className="job-info-section">
                        <h2>Job Description</h2>
                        <p>{job.description}</p>
                    </section>

                    <Link to="/jobs" className="back-jobs-link">
                        ← Back to All Jobs
                    </Link>

                </div>
            </div>
        </div>
    );
}

export default JobDetailsPage;