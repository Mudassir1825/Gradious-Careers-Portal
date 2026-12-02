import { BrowserRouter, Routes, Route } from 'react-router-dom';

import ApplicationPage from './pages/ApplicationPage.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/LoginPage.jsx';
import Register from './pages/RegisterPage.jsx';
import JobsPage from './pages/JobsPage.jsx';
import JobDetailsPage from './pages/JobDetailsPage.jsx';
import MyApplications from './pages/MyApplications.jsx';
import AdminRegister from './pages/AdminRegister.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminJobs from './pages/AdminJobs.jsx';
import AdminApplications from './pages/AdminApplications.jsx';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route path="/jobs" element={<JobsPage />} />
                <Route path="/jobs/:id" element={<JobDetailsPage />} />
                <Route path="/apply/:id" element={<ApplicationPage />} />
                <Route path="/my-applications" element={<MyApplications />} />

                <Route path="/admin-register" element={<AdminRegister />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/jobs" element={<AdminJobs />} />
                <Route path="/admin/applications" element={<AdminApplications />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;