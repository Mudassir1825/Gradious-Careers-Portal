import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './Application.css';

const API_URL = import.meta.env.VITE_API_URL;

function ApplicationPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [job, setJob] = useState(null);
    const [jobLoading, setJobLoading] = useState(true);

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        coverLetter: ''
    });

    const [resume, setResume] = useState(null);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [checkingApplication, setCheckingApplication] = useState(true);
    const [alreadyApplied, setAlreadyApplied] = useState(false);

    // CHECK LOGIN AND FETCH APPLICATION STATUS
    useEffect(() => {
        const checkApplication = async () => {
            const token = localStorage.getItem('token');
            const user = localStorage.getItem('user');

            if (!token || !user) {
                navigate('/login', {
                    replace: true,
                    state: { from: location.pathname }
                });
                return;
            }

            try {
                const response = await fetch(`${API_URL}/api/applications`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (response.status === 401 || response.status === 403) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');

                    navigate('/login', {
                        replace: true,
                        state: { from: location.pathname }
                    });
                    return;
                }

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to check applications.');
                }

                const existingApplication = data.find(
                    (application) => Number(application.job_id) === Number(id)
                );

                if (existingApplication) {
                    setAlreadyApplied(true);
                }
            } catch (error) {
                console.error('Application check error:', error);
            } finally {
                setCheckingApplication(false);
            }
        };

        checkApplication();
    }, [id, navigate, location.pathname]);

    // FETCH ACTUAL JOB DETAILS FROM DATABASE
    useEffect(() => {
        const fetchJob = async () => {
            try {
                const response = await fetch(`${API_URL}/api/jobs/${id}`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to fetch job details.');
                }

                setJob(data);
            } catch (error) {
                console.error('Job fetching error:', error);
                setJob(null);
            } finally {
                setJobLoading(false);
            }
        };

        fetchJob();
    }, [id]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');

        if (!token || !user) {
            navigate('/login', {
                replace: true,
                state: { from: location.pathname }
            });
            return;
        }

        if (alreadyApplied) {
            setMessage('You have already applied for this job.');
            return;
        }

        if (!resume) {
            setMessage('Please upload your resume.');
            return;
        }

        if (formData.phone.length !== 10) {
            setMessage('Please enter a valid 10-digit phone number.');
            return;
        }

        if (!job) {
            setMessage('Job details are unavailable.');
            return;
        }

        const applicationData = new FormData();

        applicationData.append('job_id', job.id);
        applicationData.append('applicant_name', formData.fullName);
        applicationData.append('email', formData.email);
        applicationData.append('phone', formData.phone);
        applicationData.append('cover_letter', formData.coverLetter);
        applicationData.append('resume', resume);

        setLoading(true);
        setMessage('');

        try {
            const response = await fetch(`${API_URL}/api/applications`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: applicationData
            });

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');

                navigate('/login', {
                    replace: true,
                    state: { from: location.pathname }
                });
                return;
            }

            if (response.status === 409) {
                setAlreadyApplied(true);
                setMessage(data.message || 'You have already applied for this job.');
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || 'Failed to submit application.');
            }

            alert('Application submitted successfully!');
            navigate('/my-applications');

        } catch (error) {
            console.error('Application submission error:', error);
            setMessage(error.message || 'Failed to submit application.');
        } finally {
            setLoading(false);
        }
    };

    if (jobLoading || checkingApplication) {
        return (
            <div className="application-page">
                <Navbar />
                <div className="application-container">
                    <div className="application-header">
                        <h1>Loading...</h1>
                        <p>Please wait.</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="job-not-found">
                <Navbar />
                <h2>Job Not Found</h2>
                <Link to="/jobs">Back to Jobs</Link>
            </div>
        );
    }

    return (
        <div className="application-page">
            <Navbar />

            {alreadyApplied ? (
                <div className="application-container">
                    <div className="already-applied-card">
                        <h1>Already Applied!</h1>

                        <p>
                            You have already submitted an application for this position.
                        </p>

                        <div className="already-applied-job">
                            <h3>{job.title}</h3>
                            <p>{job.company} · {job.location}</p>
                        </div>

                        <Link to="/my-applications" className="view-applications-btn">
                            View My Applications
                        </Link>

                        <Link to="/jobs" className="back-to-jobs-btn">
                            Browse Other Jobs
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="application-container">
                    <div className="application-header">
                        <h1>Apply for {job.title}</h1>
                        <p>{job.company} · {job.location}</p>
                    </div>

                    <form className="application-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                name="fullName"
                                placeholder="Enter your full name"
                                value={formData.fullName}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                name="phone"
                                placeholder="Enter your phone number"
                                value={formData.phone}
                                onChange={(e) => {
                                    const value = e.target.value
                                        .replace(/\D/g, '')
                                        .slice(0, 10);

                                    setFormData({
                                        ...formData,
                                        phone: value
                                    });
                                }}
                                pattern="[0-9]{10}"
                                maxLength="10"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Upload Resume</label>
                            <input
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={(e) => {
                                    const selectedFile = e.target.files[0];

                                    if (selectedFile && selectedFile.size > 5 * 1024 * 1024) {
                                        setResume(null);
                                        setMessage('Resume size must not exceed 5MB.');
                                        e.target.value = '';
                                        return;
                                    }

                                    setResume(selectedFile || null);
                                    setMessage('');
                                }}
                                required
                            />
                            <small>
                                Accepted formats: PDF, DOC, DOCX · Maximum size: 5MB
                            </small>
                        </div>

                        <div className="form-group">
                            <label>Cover Letter</label>
                            <textarea
                                name="coverLetter"
                                placeholder="Tell us why you are suitable for this role..."
                                value={formData.coverLetter}
                                onChange={handleChange}
                                rows="5"
                            />
                        </div>

                        <button
                            type="submit"
                            className="submit-application-btn"
                            disabled={loading}
                        >
                            {loading ? 'Submitting...' : 'Submit Application'}
                        </button>

                        {message && (
                            <p className="application-message">
                                {message}
                            </p>
                        )}
                    </form>
                </div>
            )}
        </div>
    );
}

export default ApplicationPage;