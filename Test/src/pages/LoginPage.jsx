import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

function Login() {
    const [role, setRole] = useState('candidate');
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

        setMessage('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const { email, password } = formData;

        if (!email || !password) {
            setMessage('Please fill in all fields.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const response = await fetch('https://gradious-careers-portal-production-034fe885.up.railway.app/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed.');
            }

            // Check the actual role returned by the backend
            if (role === 'recruiter' && data.user.role !== 'admin') {
                throw new Error('This account is not an Admin account.');
            }

            if (role === 'candidate' && data.user.role === 'admin') {
                throw new Error('Please select Admin / Recruiter to login.');
            }

            // Store login information
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            setMessage('Login successful!');

            // Redirect based on actual database role
            setTimeout(() => {
                if (data.user.role === 'admin') {
                    navigate('/admin-dashboard');
                } else {
                    navigate('/');
                }
            }, 800);

        } catch (error) {
            setMessage(error.message || 'Unable to connect to the server.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">

                <div className="login-header">
                    <h1>Gradious<span>Careers</span></h1>
                    <h2>Welcome Back!</h2>
                    <p>Login to continue your career journey.</p>
                </div>

                {/* Role Selection */}
                <div className="role-selection">

                    <button
                        type="button"
                        className={
                            role === 'candidate'
                                ? 'role-btn active'
                                : 'role-btn'
                        }
                        onClick={() => {
                            setRole('candidate');
                            setMessage('');
                        }}
                    >
                        Candidate
                    </button>

                    <button
                        type="button"
                        className={
                            role === 'recruiter'
                                ? 'role-btn active'
                                : 'role-btn'
                        }
                        onClick={() => {
                            setRole('recruiter');
                            setMessage('');
                        }}
                    >
                        Admin / Recruiter
                    </button>

                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit}>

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
                        <label>Password</label>

                        <div className="password-field">

                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>

                        </div>
                    </div>

                    <div className="forgot-password">
                        <Link to="/forgot-password">
                            Forgot Password?
                        </Link>
                    </div>

                    <button
                        type="submit"
                        className="login-submit"
                        disabled={loading}
                    >
                        {loading
                            ? 'Logging in...'
                            : `Login as ${
                                role === 'candidate'
                                    ? 'Candidate'
                                    : 'Recruiter'
                            }`}
                    </button>

                    {message && (
                        <p className="login-message">
                            {message}
                        </p>
                    )}

                </form>

                {/* Registration Links */}
                <div className="register-link">

                    {role === 'candidate' ? (
                        <p>
                            Don't have an account?
                            <Link to="/register"> Register Now</Link>
                        </p>
                    ) : (
                        <p>
                            Need an admin account?
                            <Link to="/admin-register">
                                {' '}Register as Admin
                            </Link>
                        </p>
                    )}

                </div>

                <div className="back-home">
                    <Link to="/">← Back to Home</Link>
                </div>

            </div>
        </div>
    );
}

export default Login;