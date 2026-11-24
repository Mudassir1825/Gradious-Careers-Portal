import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import './Home.css';

function Home() {
    const [backendMessage, setBackendMessage] = useState('');

    useEffect(() => {
        fetch('http://https://interview-management-system-production-f88c36ce.up.railway.app/api/test')
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Failed to connect to backend');
                }
                return response.json();
            })
            .then((data) => setBackendMessage(data.message))
            .catch((error) => console.error('Backend connection error:', error));
    }, []);

    return (
        <div className="home-page">
            <Navbar />

            <section className="hero">
                <div className="hero-content">
                    <h1>Find Your <span>Dream Job</span></h1>
                    <p>
                        Discover exciting career opportunities and take the next step
                        towards building your professional future with Gradious Careers.
                    </p>

                    <div className="hero-search">
                        <input
                            type="text"
                            placeholder="Search job titles or skills..."
                        />
                        <input
                            type="text"
                            placeholder="Enter location..."
                        />
                        <button>Search Jobs</button>
                    </div>

                    <div className="popular-searches">
                        <span>Popular Searches:</span>
                        <span>React Developer</span>
                        <span>Java Developer</span>
                        <span>Software Tester</span>
                    </div>
                </div>
            </section>

            <section className="features" id="about">
                <div className="feature-card">
                    <h3>Explore Opportunities</h3>
                    <p>
                        Discover job opportunities across different industries
                        and find roles that match your skills.
                    </p>
                </div>

                <div className="feature-card">
                    <h3>Easy Applications</h3>
                    <p>
                        Apply for jobs easily and keep track of your applications
                        in one convenient place.
                    </p>
                </div>

                <div className="feature-card">
                    <h3>Career Growth</h3>
                    <p>
                        Find opportunities that help you develop your skills
                        and grow your professional career.
                    </p>
                </div>
            </section>

            <footer className="home-footer" id="contact">
                <p>© 2026 Gradious Careers. All rights reserved.</p>
            </footer>
        </div>
    );
}

export default Home;