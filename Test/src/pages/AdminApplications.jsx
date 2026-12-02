import { useEffect, useState } from 'react';
import './AdminApplications.css';

const API_URL = import.meta.env.VITE_API_URL;
function AdminApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await fetch(`${API_URL}/api/admin/applications`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch applications');
                }

                setApplications(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchApplications();
    }, []);

    const formatDate = (date) => {
        if (!date) return 'N/A';

        return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="admin-applications-container">

            <div className="applications-header">
                <div>
                    <h1>Candidate Applications</h1>
                    <p>View and manage applications submitted by candidates.</p>
                </div>

                <div className="applications-count">
                    <span>Total Applications</span>
                    <h2>{applications.length}</h2>
                </div>
            </div>

            {loading ? (
                <p className="applications-message">
                    Loading applications...
                </p>
            ) : error ? (
                <p className="applications-error">{error}</p>
            ) : applications.length === 0 ? (
                <div className="applications-empty">
                    <h2>No Applications Yet</h2>
                    <p>Candidate applications will appear here.</p>
                </div>
            ) : (
                <div className="applications-table-wrapper">
                    <table className="admin-applications-table">

                        <thead>
                            <tr>
                                <th>Candidate</th>
                                <th>Contact</th>
                                <th>Job Details</th>
                                <th>Applied Date</th>
                                <th>Resume</th>
                                <th>Cover Letter</th>
                            </tr>
                        </thead>

                        <tbody>
                            {applications.map((application) => (
                                <tr key={application.id}>

                                    <td>
                                        <strong>
                                            {application.applicant_name}
                                        </strong>
                                    </td>

                                    <td>
                                        <div>{application.email}</div>
                                        <div>{application.phone}</div>
                                    </td>

                                    <td>
                                        <strong>
                                            {application.job_title}
                                        </strong>
                                        <div>{application.company_name}</div>
                                        <div>{application.job_location}</div>
                                    </td>

                                    <td>
                                        {formatDate(application.applied_at)}
                                    </td>

                                    <td>
                                        {application.resume_url ? (
                                            <a
                                                href={application.resume_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="resume-link"
                                            >
                                                View Resume
                                            </a>
                                        ) : application.resume_filename ? (
                                            <a
                                                href={`${API_URL}/uploads/${encodeURIComponent(application.resume_filename)}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="resume-link"
                                            >
                                                View Old Resume
                                            </a>
                                        ) : (
                                            'Not uploaded'
                                        )}
                                    </td>

                                    <td>
                                        {application.cover_letter || 'Not provided'}
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            )}

        </div>
    );
}

export default AdminApplications;