const express = require('express');
const cors = require('cors');
const db = require('./db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 5000;
const JWT_SECRET = 'gradious_secret_key';

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded resumes
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'uploads'));
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// Resume File Validation
const fileFilter = (req, file, cb) => {
    const allowedExtensions = ['.pdf', '.doc', '.docx'];
    const extension = path.extname(file.originalname).toLowerCase();

    if (allowedExtensions.includes(extension)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF, DOC and DOCX files are allowed.'));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// JWT Authentication Middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access denied. Please login.' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid or expired token.' });
        }

        req.user = user;
        next();
    });
}

// Home Route
app.get('/', (req, res) => {
    res.send('Gradious Careers Portal Backend is running');
});

// Test Route
app.get('/api/test', (req, res) => {
    res.json({ message: 'API is working successfully' });
});

// Database Test
app.get('/api/db-test', (req, res) => {
    db.query('SELECT 1', (err, result) => {
        if (err) {
            return res.status(500).json({ message: 'Database connection failed' });
        }

        res.json({ message: 'Database connected successfully' });
    });
});

// Get Jobs
app.get('/api/jobs', (req, res) => {
    db.query('SELECT * FROM jobs', (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Error fetching jobs' });
        }

        res.json(results);
    });
});

// Register
app.post('/api/register', async (req, res) => {
    const { full_name, email, password } = req.body;

    if (!full_name || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = 'INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)';

        db.query(sql, [full_name, email, hashedPassword], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ message: 'Email already registered' });
                }

                return res.status(500).json({ message: 'Registration failed' });
            }

            res.status(201).json({ message: 'Registration successful' });
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error during registration' });
    }
});

// Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    const sql = 'SELECT * FROM users WHERE email = ?';

    db.query(sql, [email], async (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Login failed' });
        }

        if (results.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const user = results[0];

        try {
            const passwordMatch = await bcrypt.compare(password, user.password);

            if (!passwordMatch) {
                return res.status(401).json({ message: 'Invalid email or password' });
            }

            const token = jwt.sign(
                { id: user.id, email: user.email },
                JWT_SECRET,
                { expiresIn: '1h' }
            );

            res.json({
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    full_name: user.full_name,
                    email: user.email
                }
            });
        } catch (error) {
            res.status(500).json({ message: 'Server error during login' });
        }
    });
});

// Submit Job Application with Resume Upload
app.post('/api/applications', authenticateToken, upload.single('resume'), (req, res) => {
    const { job_id, applicant_name, email, phone, cover_letter } = req.body;
    const user_id = req.user.id;

    if (!job_id || !applicant_name || !email || !phone) {
        return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    if (!req.file) {
        return res.status(400).json({ message: 'Please upload your resume' });
    }

    const resume_filename = req.file.filename;

    const checkSql = 'SELECT id FROM applications WHERE user_id = ? AND job_id = ?';

    db.query(checkSql, [user_id, job_id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Error checking application' });
        }

        if (results.length > 0) {
            return res.status(409).json({ message: 'You have already applied for this job.' });
        }

        const insertSql = `
            INSERT INTO applications
            (job_id, user_id, applicant_name, email, phone, cover_letter, resume_filename)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        db.query(
            insertSql,
            [job_id, user_id, applicant_name, email, phone, cover_letter, resume_filename],
            (err, result) => {
                if (err) {
                    return res.status(500).json({ message: 'Error submitting application' });
                }

                res.status(201).json({
                    message: 'Application submitted successfully',
                    applicationId: result.insertId,
                    resume: resume_filename
                });
            }
        );
    });
});

// Get Applications for Logged-in User
app.get('/api/applications', authenticateToken, (req, res) => {
    const user_id = req.user.id;

    const sql = `
        SELECT 
            applications.*,
            jobs.title AS job_title,
            jobs.company AS company_name,
            jobs.location AS job_location
        FROM applications
        JOIN jobs ON applications.job_id = jobs.id
        WHERE applications.user_id = ?
        ORDER BY applications.applied_at DESC
    `;

    db.query(sql, [user_id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Error fetching applications' });
        }

        res.json(results);
    });
});

// Delete Application and Resume File
app.delete('/api/applications/:id', authenticateToken, (req, res) => {
    const applicationId = req.params.id;
    const user_id = req.user.id;

    const selectSql = 'SELECT resume_filename FROM applications WHERE id = ? AND user_id = ?';

    db.query(selectSql, [applicationId, user_id], (err, results) => {
        if (err) {
            return res.status(500).json({ message: 'Error finding application' });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: 'Application not found' });
        }

        const resumeFilename = results[0].resume_filename;

        const deleteSql = 'DELETE FROM applications WHERE id = ? AND user_id = ?';

        db.query(deleteSql, [applicationId, user_id], (err, result) => {
            if (err) {
                return res.status(500).json({ message: 'Error deleting application' });
            }

            if (resumeFilename) {
                const resumePath = path.join(__dirname, 'uploads', resumeFilename);

                fs.unlink(resumePath, (fileErr) => {
                    if (fileErr) {
                        console.error('Resume deletion error:', fileErr);
                    } else {
                        console.log('Resume file deleted successfully:', resumeFilename);
                    }
                });
            }

            res.json({ message: 'Application deleted successfully' });
        });
    });
});

// Multer Error Handler
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ message: 'Resume size must not exceed 5MB' });
        }

        return res.status(400).json({ message: err.message });
    }

    if (err) {
        return res.status(400).json({ message: err.message });
    }

    next();
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});