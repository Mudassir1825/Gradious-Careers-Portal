import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="nav-logo">
                Gradious<span>Careers</span>
            </div>

            <div className="nav-links">
                <Link to="/">Home</Link>
                <Link to="/jobs">Find Jobs</Link>
                <Link to="/my-applications">My Applications</Link>
                <a href="/#about">About Us</a>
                <a href="/#contact">Contact</a>
            </div>

            <div className="nav-buttons">
                {user ? (
                    <>
                        <span className="welcome-user">
                            Welcome, {user.full_name}
                        </span>
                        <button onClick={handleLogout} className="logout-btn">
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="login-btn">Login</Link>
                        <Link to="/register" className="register-btn">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;