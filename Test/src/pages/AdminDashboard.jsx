import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');

        if (!token || !storedUser || storedUser.role !== 'admin') {
            navigate('/login');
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
                marginBottom: '35px'
            }}>
                <div>
                    <h1 style={{ margin: 0, color: '#2563eb' }}>
                        Gradious Careers
                    </h1>
                    <p style={{ color: '#64748b' }}>
                        Admin Dashboard
                    </p>
                </div>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px'
                }}>
                    <span style={{ color: '#334155' }}>
                        Welcome, {user.full_name}
                    </span>

                    <button
                        onClick={handleLogout}
                        style={{
                            background: '#ef4444',
                            color: 'white',
                            border: 'none',
                            padding: '12px 20px',
                            borderRadius: '8px',
                            cursor: 'pointer'
                        }}
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* Dashboard Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '20px',
                marginBottom: '35px'
            }}>

                <div style={cardStyle}>
                    <h3>Total Jobs</h3>
                    <h1>Manage Jobs</h1>
                    <p>View and create job postings</p>
                </div>

                <div style={cardStyle}>
                    <h3>Applications</h3>
                    <h1>Manage Applicants</h1>
                    <p>Review candidate applications</p>
                </div>

                <div style={cardStyle}>
                    <h3>Admin Account</h3>
                    <h1>Active</h1>
                    <p>{user.email}</p>
                </div>

            </div>

            {/* Actions */}
            <div style={{
                background: 'white',
                padding: '30px',
                borderRadius: '15px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
            }}>
                <h2 style={{ color: '#1e293b' }}>
                    Admin Controls
                </h2>

                <div style={{
                    display: 'flex',
                    gap: '15px',
                    flexWrap: 'wrap',
                    marginTop: '25px'
                }}>

                    <button
                        onClick={() => navigate('/admin/jobs')}
                        style={buttonStyle}
                    >
                        Manage Jobs
                    </button>

                    <button
                        onClick={() => navigate('/admin/applications')}
                        style={buttonStyle}
                    >
                        View Applications
                    </button>

                    <button
                        onClick={() => navigate('/jobs')}
                        style={{
                            ...buttonStyle,
                            background: '#64748b'
                        }}
                    >
                        View Careers Page
                    </button>

                </div>
            </div>

        </div>
    );
}

const cardStyle = {
    background: 'white',
    padding: '25px',
    borderRadius: '15px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
    color: '#334155'
};

const buttonStyle = {
    background: '#2563eb',
    color: 'white',
    border: 'none',
    padding: '15px 25px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px'
};

export default AdminDashboard;