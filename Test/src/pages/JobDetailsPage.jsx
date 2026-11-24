import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import jobs from '../data/jobs.js';
import './JobDetails.css';

function JobDetailsPage() {
    const { id } = useParams();

    const job = jobs.find((item) => item.id === Number(id));

    if (!job) {
        return (
            <div className="job-not-found">
                <h2>Job Not Found</h2>
                <Link to="/jobs">Back to Jobs</Link>
            </div>
        );
    }

    return (
        <div className="job-details-page">
            <Navbar />

            <div className="job-details-container">

                <div className="job-details-header">
                    <div className="job-company-logo">
                        {job.company.charAt(0)}
                    </div>

                    <h1>{job.title}</h1>
                    <p>{job.company}</p>

                    <div className="job-meta">
                        <span>📍 {job.location}</span>
                        <span>💼 {job.type}</span>
                        <span>Experience: {job.experience}</span>
                        <span>Salary: {job.salary}</span>
                    </div>

                    <Link to={`/apply/${job.id}`} className="details-apply-btn">
                        Apply Now
                    </Link>
                </div>

                <div className="job-information">

                    <section className="job-info-section">
                        <h2>Job Description</h2>
                        <p>{job.description}</p>
                    </section>

                    <section className="job-info-section">
                        <h2>Required Skills</h2>
                        <div className="skills-list">
                            {job.skills.map((skill, index) => (
                                <span key={index}>{skill}</span>
                            ))}
                        </div>
                    </section>

                    <section className="job-info-section">
                        <h2>Key Responsibilities</h2>
                        <ul>
                            {job.responsibilities.map((item, index) => (
                                <li key={index}>{item}</li>
                            ))}
                        </ul>
                    </section>

                    <section className="job-info-section">
                        <h2>Qualifications</h2>
                        <ul>
                            {job.qualifications.map((item, index) => (
                                <li key={index}>{item}</li>
                            ))}
                        </ul>
                    </section>

                    <Link to="/jobs" className="back-jobs-link">
                        ← Back to All Jobs
                    </Link>

                </div>
            </div>
        </div>
    );
}

export default JobDetailsPage;