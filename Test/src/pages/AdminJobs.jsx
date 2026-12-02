import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

function AdminJobs() {
    const navigate = useNavigate();

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [editingJob, setEditingJob] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        company: '',
        location: '',
        job_type: 'Full Time',
        experience: '',
        salary: '',
        description: ''
    });

    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    useEffect(() => {
        if (!token || !user || user.role !== 'admin') {
            navigate('/login');
            return;
        }

        fetchJobs();
    }, [navigate]);

    const fetchJobs = async () => {
        try {
            const response = await fetch(`${API_URL}/api/jobs`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch jobs');
            }

            setJobs(data);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setFormData({
            title: '',
            company: '',
            location: '',
            job_type: 'Full Time',
            experience: '',
            salary: '',
            description: ''
        });

        setEditingJob(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        try {
            const response = await fetch(`${API_URL}/api/jobs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to add job');
            }

            setMessage('Job added successfully!');
            resetForm();
            fetchJobs();

        } catch (error) {
            setMessage(error.message);
        }
    };

    const handleEdit = (job) => {
        setEditingJob(job.id);

        setFormData({
            title: job.title || '',
            company: job.company || '',
            location: job.location || '',
            job_type: job.job_type || 'Full Time',
            experience: job.experience || '',
            salary: job.salary || '',
            description: job.description || ''
        });

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setMessage('');

        try {
            const response = await fetch(
                `${API_URL}/api/jobs/${editingJob}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update job');
            }

            setMessage('Job updated successfully!');
            resetForm();
            fetchJobs();

        } catch (error) {
            setMessage(error.message);
        }
    };

    const handleDelete = async (jobId) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this job?'
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(
                `${API_URL}/api/jobs/${jobId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to delete job');
            }

            setMessage('Job deleted successfully!');
            fetchJobs();

        } catch (error) {
            setMessage(error.message);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (loading) {
        return (
            <h2 style={{ textAlign: 'center', marginTop: '50px' }}>
                Loading jobs...
            </h2>
        );
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: '#f4f7fb',
            padding: '30px',
            fontFamily: 'Arial, sans-serif'
        }}>

            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '15px',
                marginBottom: '30px'
            }}>
                <div>
                    <h1 style={{ color: '#2563eb', margin: 0 }}>
                        Gradious Careers
                    </h1>

                    <h2 style={{ color: '#334155' }}>
                        Manage Jobs
                    </h2>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={() => navigate('/admin')}
                        style={buttonStyle}
                    >
                        Dashboard
                    </button>

                    <button
                        onClick={handleLogout}
                        style={logoutStyle}
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* Job Form */}
            <div style={cardStyle}>
                <h2>{editingJob ? 'Edit Job' : 'Add New Job'}</h2>

                <form onSubmit={editingJob ? handleUpdate : handleSubmit}>

                    <div style={gridStyle}>
                        <input
                            name="title"
                            placeholder="Job Title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            style={inputStyle}
                        />

                        <input
                            name="company"
                            placeholder="Company Name"
                            value={formData.company}
                            onChange={handleChange}
                            required
                            style={inputStyle}
                        />

                        <input
                            name="location"
                            placeholder="Location"
                            value={formData.location}
                            onChange={handleChange}
                            required
                            style={inputStyle}
                        />

                        <select
                            name="job_type"
                            value={formData.job_type}
                            onChange={handleChange}
                            style={inputStyle}
                        >
                            <option value="Full Time">Full Time</option>
                            <option value="Part Time">Part Time</option>
                            <option value="Internship">Internship</option>
                            <option value="Contract">Contract</option>
                        </select>

                        <input
                            name="experience"
                            placeholder="Experience (e.g. 0-2 Years)"
                            value={formData.experience}
                            onChange={handleChange}
                            style={inputStyle}
                        />

                        <input
                            name="salary"
                            placeholder="Salary (e.g. 3-5 LPA)"
                            value={formData.salary}
                            onChange={handleChange}
                            style={inputStyle}
                        />
                    </div>

                    <textarea
                        name="description"
                        placeholder="Job Description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        rows="5"
                        style={{
                            ...inputStyle,
                            width: '100%',
                            boxSizing: 'border-box',
                            marginTop: '15px',
                            resize: 'vertical'
                        }}
                    />

                    <div style={{
                        display: 'flex',
                        gap: '10px',
                        marginTop: '20px'
                    }}>
                        <button type="submit" style={buttonStyle}>
                            {editingJob ? 'Update Job' : 'Add Job'}
                        </button>

                        {editingJob && (
                            <button
                                type="button"
                                onClick={resetForm}
                                style={cancelStyle}
                            >
                                Cancel
                            </button>
                        )}
                    </div>

                </form>

                {message && (
                    <p style={{
                        marginTop: '15px',
                        color: message.toLowerCase().includes('success')
                            ? 'green'
                            : 'red'
                    }}>
                        {message}
                    </p>
                )}
            </div>

            {/* Jobs List */}
            <div style={{
                ...cardStyle,
                marginTop: '30px'
            }}>
                <h2>Posted Jobs ({jobs.length})</h2>

                {jobs.length === 0 ? (
                    <p>No jobs have been posted yet.</p>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '20px'
                    }}>
                        {jobs.map((job) => (
                            <div
                                key={job.id}
                                style={{
                                    border: '1px solid #e2e8f0',
                                    padding: '20px',
                                    borderRadius: '12px',
                                    background: '#fff'
                                }}
                            >
                                <h3 style={{ color: '#2563eb' }}>
                                    {job.title}
                                </h3>

                                <p><strong>Company:</strong> {job.company}</p>
                                <p><strong>Location:</strong> {job.location}</p>
                                <p><strong>Type:</strong> {job.job_type}</p>

                                <p>
                                    <strong>Experience:</strong>{' '}
                                    {job.experience || 'Not specified'}
                                </p>

                                <p>
                                    <strong>Salary:</strong>{' '}
                                    {job.salary || 'Not specified'}
                                </p>

                                <div style={{
                                    display: 'flex',
                                    gap: '10px',
                                    marginTop: '15px'
                                }}>
                                    <button
                                        onClick={() => handleEdit(job)}
                                        style={buttonStyle}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(job.id)}
                                        style={deleteStyle}
                                    >
                                        Delete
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

const cardStyle = {
    background: 'white',
    padding: '25px',
    borderRadius: '15px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
};

const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '15px'
};

const inputStyle = {
    padding: '13px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '15px',
    width: '100%',
    boxSizing: 'border-box'
};

const buttonStyle = {
    background: '#2563eb',
    color: 'white',
    border: 'none',
    padding: '12px 20px',
    borderRadius: '8px',
    cursor: 'pointer'
};

const logoutStyle = {
    ...buttonStyle,
    background: '#ef4444'
};

const cancelStyle = {
    ...buttonStyle,
    background: '#64748b'
};

const deleteStyle = {
    ...buttonStyle,
    background: '#ef4444'
};

export default AdminJobs;