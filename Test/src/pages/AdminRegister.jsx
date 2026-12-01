import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Register.css';

function AdminRegister() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [adminKey, setAdminKey] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();

        const response = await fetch('https://gradious-careers-portal-production-034fe885.up.railway.app/api/admin-register', {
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
        });

        const data = await response.json();

        if (response.ok) {
            alert('Admin registration successful! Please login.');
            navigate('/login');
        } else {
            alert(data.message || 'Admin registration failed');
        }
    };

    return (
        <div className="register-container">
            <div className="register-box">
                <h2>Admin Registration</h2>
                <p>Create your administrator account</p>

                <form onSubmit={handleRegister}>
                    <input
                        type="text"
                        placeholder="Full Name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                    />

                    <input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <input
                        type="text"
                        placeholder="Admin Invitation Key"
                        value={adminKey}
                        onChange={(e) => setAdminKey(e.target.value)}
                        required
                    />

                    <button type="submit">Register as Admin</button>
                </form>

                <p>
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    );
}

export default AdminRegister;