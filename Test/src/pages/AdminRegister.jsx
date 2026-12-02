import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './AdminRegister.css';

function AdminRegister() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [adminKey, setAdminKey] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await fetch(
                'https://gradious-careers-portal-production-034fe885.up.railway.app/api/admin-register',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        fullName,
                        email,
                        password,
                        adminKey
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {
                alert('Admin registration successful! Please login.');
                navigate('/login');
            } else {
                setError(data.message || 'Admin registration failed');
            }
        } catch (error) {
            setError('Unable to connect to the server. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-register-container">

            <div className="admin-register-box">

                <div className="admin-register-icon">
                    🛡️
                </div>

                <h2>Admin Registration</h2>

                <p className="admin-register-subtitle">
                    Create your administrator account
                </p>

                {error && (
                    <div className="admin-register-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleRegister}>

                    <div className="admin-input-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            placeholder="Enter your full name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="admin-input-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="admin-input-group">
                        <label>Password</label>
                        <input
                            type="password"
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div className="admin-input-group">
                        <label>Admin Invitation Key</label>
                        <input
                            type="password"
                            placeholder="Enter admin invitation key"
                            value={adminKey}
                            onChange={(e) => setAdminKey(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="admin-register-button"
                    >
                        {loading ? 'Creating Account...' : 'Register as Admin'}
                    </button>

                </form>

                <p className="admin-login-text">
                    Already have an account?
                    <Link to="/login"> Login</Link>
                </p>

                <div className="admin-register-footer">
                    Gradious Careers Portal
                </div>

            </div>

        </div>
    );
}

export default AdminRegister;