import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import './MyApplications.css';

const API_URL = import.meta.env.VITE_API_URL;

function MyApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    const fetchApplications = async () => {
        const token = localStorage.getItem('token');

        if (!token) {
            setMessage('Please login to view your applications.');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/applications`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch applications.');
            }

            setApplications(data);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, []);

    const handleDelete = async (id) => {
        const token = localStorage.getItem('token');

        if (!window.confirm('Are you sure you want to delete this application?')) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/applications/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to delete application.');
            }

            setApplications((previousApplications) =>
                previousApplications.filter((application) => application.id !== id)
            );

            alert('Application deleted successfully!');
        } catch (error) {
            alert(error.message);
        }
    };

    const getStatusClass = (status) => {
        return (status || 'pending').toLowerCase();
    };

    const formatDate = (date) => {
        if (!date) return 'Not available';

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) {
            return 'Not available';
        }

        return parsedDate.toLocaleDateString();
    };

    return (
        <div className="my-applications-page">
            <Navbar />

            <div className="my-applications-container">
                <div className="applications-header">
                    <h1>My Applications</h1>
                    <p>Track and manage your job applications.</p>
                </div>

                {loading && (
                    <div className="applications-message">
                        <p>Loading applications...</p>
                    </div>
                )}

                {!loading && message && (
                    <div className="applications-message">
                        <p>{message}</p>
                    </div>
                )}

                {!loading && !message && applications.length === 0 && (
                    <div className="no-applications">
                        <div className="no-applications-icon">
                            <svg
                                width="50"
                                height="50"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="4" y="3" width="16" height="18" rx="2" />
                                <path d="M8 8h8" />
                                <path d="M8 12h8" />
                                <path d="M8 16h5" />
                            </svg>
                        </div>
                        <h3>No applications found</h3>
                        <p>You haven't applied for any jobs yet.</p>
                    </div>
                )}

                {!loading && !message && applications.length > 0 && (
                    <div className="applications-list">
                        {applications.map((application) => (
                            <div className="application-card" key={application.id}>
                                <div className="application-card-header">
                                    <div className="application-job-info">
                                        <h2>{application.job_title}</h2>
                                        <h3>{application.company_name}</h3>
                                        <p className="application-location">
                                            {application.job_location}
                                        </p>
                                    </div>

                                    <span className={`application-status ${getStatusClass(application.status)}`}>
                                        {application.status}
                                    </span>
                                </div>

                                <div className="application-divider"></div>

                                <div className="application-details-grid">
                                    <div className="application-detail">
                                        <span className="detail-label">Applicant</span>
                                        <span className="detail-value">
                                            {application.applicant_name}
                                        </span>
                                    </div>

                                    <div className="application-detail">
                                        <span className="detail-label">Email</span>
                                        <span className="detail-value">
                                            {application.email}
                                        </span>
                                    </div>

                                    <div className="application-detail">
                                        <span className="detail-label">Phone</span>
                                        <span className="detail-value">
                                            {application.phone}
                                        </span>
                                    </div>

                                    <div className="application-detail">
                                        <span className="detail-label">Applied Date</span>
                                        <span className="detail-value">
                                            {formatDate(application.applied_at)}
                                        </span>
                                    </div>
                                </div>

                                {application.cover_letter && (
                                    <div className="application-cover-letter">
                                        <h4>Cover Letter</h4>
                                        <p>{application.cover_letter}</p>
                                    </div>
                                )}

                                {(application.resume_url || application.resume_filename) && (
                                    <div className="application-resume">
                                        <div className="resume-icon">
                                            <svg
                                                width="24"
                                                height="24"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                                <path d="M14 2v6h6" />
                                                <path d="M8 13h8" />
                                                <path d="M8 17h8" />
                                                <path d="M8 9h2" />
                                            </svg>
                                        </div>

                                        <div className="resume-info">
                                            <span className="detail-label">
                                                Resume Attachment
                                            </span>
                                            <p className="resume-filename">
                                                {application.resume_filename || 'Resume uploaded'}
                                            </p>
                                        </div>

                                        {application.resume_filename && (
                                            <span className="resume-file-badge">
                                                {application.resume_filename.split('.').pop().toUpperCase()}
                                            </span>
                                        )}

                                        <a
                                            href={
                                                application.resume_url ||
                                                `${API_URL}/uploads/${encodeURIComponent(application.resume_filename)}`
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="resume-link"
                                        >
                                            View Resume
                                        </a>
                                    </div>
                                )}

                                <div className="application-card-footer">
                                    <button
                                        onClick={() => handleDelete(application.id)}
                                        className="delete-application-btn"
                                    >
                                        Delete Application
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default MyApplications;