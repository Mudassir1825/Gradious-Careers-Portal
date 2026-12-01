import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Register.css';

function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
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

        const { fullName, email, phone, password, confirmPassword } = formData;

        if (phone.length !== 10) {
            setMessage('Phone number must contain exactly 10 digits.');
            return;
        }

        if (password.length < 8) {
            setMessage('Password must contain at least 8 characters.');
            return;
        }

        if (password !== confirmPassword) {
            setMessage('Passwords do not match.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const response = await fetch('https://gradious-careers-portal-production-034fe885.up.railway.app/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    full_name: fullName,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            setMessage('Registration successful! You can now log in.');

            setFormData({
                fullName: '',
                email: '',
                phone: '',
                password: '',
                confirmPassword: ''
            });

        } catch (error) {
            setMessage(error.message || 'Unable to connect to the server.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">
            <div className="register-card">

                <div className="register-header">
                    <h1>Gradious<span>Careers</span></h1>
                    <h2>Create Your Account</h2>
                    <p>Join us and discover exciting career opportunities.</p>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="register-form-group">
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

                    <div className="register-form-group">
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

                    <div className="register-form-group">
                        <label>Phone Number</label>
                        <input
                            type="tel"
                            name="phone"
                            placeholder="Enter 10-digit phone number"
                            value={formData.phone}
                            onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '').slice(0, 10);

                                setFormData({
                                    ...formData,
                                    phone: value
                                });

                                setMessage('');
                            }}
                            required
                        />
                    </div>

                    <div className="register-form-group">
                        <label>Password</label>
                        <div className="register-password-field">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="Create a password"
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

                    <div className="register-form-group">
                        <label>Confirm Password</label>
                        <div className="register-password-field">
                            <input
                                type={showConfirmPassword ? 'text' : 'password'}
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            >
                                {showConfirmPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="register-submit" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>

                    {message && (
                        <p className="register-message">{message}</p>
                    )}

                </form>

                <div className="register-login-link">
                    <p>
                        Already have an account?
                        <Link to="/login"> Login</Link>
                    </p>
                </div>

                <div className="register-back-home">
                    <Link to="/">← Back to Home</Link>
                </div>

            </div>
        </div>
    );
}

export default Register;