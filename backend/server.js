import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import db from './db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

const JWT_SECRET = process.env.JWT_SECRET || 'gradious_secret_key';
const ADMIN_REGISTRATION_KEY = process.env.ADMIN_REGISTRATION_KEY;

const uploadsDirectory = path.join(__dirname, 'uploads');

// Ensure uploads folder exists
if (!fs.existsSync(uploadsDirectory)) {
    fs.mkdirSync(uploadsDirectory, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded resumes
app.use('/uploads', express.static(uploadsDirectory));

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDirectory);
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname).toLowerCase()}`);
    }
});

// Resume File Validation
const fileFilter = (req, file, cb) => {
    const allowedExtensions = ['.pdf', '.doc', '.docx'];
    const extension = path.extname(file.originalname).toLowerCase();

    const allowedMimeTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (
        allowedExtensions.includes(extension) &&
        allowedMimeTypes.includes(file.mimetype)
    ) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF, DOC and DOCX files are allowed.'));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// JWT Authentication Middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Access denied. Please login.'
        });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                message: 'Invalid or expired token.'
            });
        }

        req.user = user;
        next();
    });
}

// Admin Authentication Middleware
function authenticateAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
            message: 'Access denied. Admins only.'
        });
    }

    next();
}

// Home Route
app.get('/', (req, res) => {
    res.send('Gradious Careers Portal Backend is running');
});

// Test Route
app.get('/api/test', (req, res) => {
    res.json({
        message: 'API is working successfully'
    });
});

// Database Test
app.get('/api/db-test', (req, res) => {
    db.query('SELECT 1', (err) => {
        if (err) {
            console.error('Database test error:', err);

            return res.status(500).json({
                message: 'Database connection failed'
            });
        }

        res.json({
            message: 'Database connected successfully'
        });
    });
});

// Get All Jobs
app.get('/api/jobs', (req, res) => {
    db.query('SELECT * FROM jobs ORDER BY id DESC', (err, results) => {
        if (err) {
            console.error('Fetch jobs error:', err);

            return res.status(500).json({
                message: 'Error fetching jobs'
            });
        }

        res.json(results);
    });
});

// Get Single Job by ID
app.get('/api/jobs/:id', (req, res) => {
    const jobId = req.params.id;

    if (!/^\d+$/.test(jobId)) {
        return res.status(400).json({
            message: 'Invalid job ID'
        });
    }

    db.query('SELECT * FROM jobs WHERE id = ?', [jobId], (err, results) => {
        if (err) {
            console.error('Fetch single job error:', err);

            return res.status(500).json({
                message: 'Error fetching job details'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: 'Job not found'
            });
        }

        res.json(results[0]);
    });
});

// Admin - Add Job
app.post('/api/jobs', authenticateToken, authenticateAdmin, (req, res) => {
    const {
        title,
        company,
        location,
        job_type,
        experience,
        salary,
        description
    } = req.body;

    if (!title || !company || !location || !description) {
        return res.status(400).json({
            message: 'Please fill in all required fields'
        });
    }

    const sql = `
        INSERT INTO jobs
        (title, company, location, job_type, experience, salary, description)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [title, company, location, job_type, experience, salary, description],
        (err, result) => {
            if (err) {
                console.error('Add job error:', err);

                return res.status(500).json({
                    message: 'Error adding job'
                });
            }

            res.status(201).json({
                message: 'Job added successfully',
                jobId: result.insertId
            });
        }
    );
});

// Admin - Edit Job
app.put('/api/jobs/:id', authenticateToken, authenticateAdmin, (req, res) => {
    const jobId = req.params.id;

    const {
        title,
        company,
        location,
        job_type,
        experience,
        salary,
        description
    } = req.body;

    if (!title || !company || !location || !description) {
        return res.status(400).json({
            message: 'Please fill in all required fields'
        });
    }

    const sql = `
        UPDATE jobs
        SET title = ?,
            company = ?,
            location = ?,
            job_type = ?,
            experience = ?,
            salary = ?,
            description = ?
        WHERE id = ?
    `;

    db.query(
        sql,
        [title, company, location, job_type, experience, salary, description, jobId],
        (err, result) => {
            if (err) {
                console.error('Update job error:', err);

                return res.status(500).json({
                    message: 'Error updating job'
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Job not found'
                });
            }

            res.json({
                message: 'Job updated successfully'
            });
        }
    );
});

// Admin - Delete Job
app.delete('/api/jobs/:id', authenticateToken, authenticateAdmin, (req, res) => {
    const jobId = req.params.id;

    const sql = 'DELETE FROM jobs WHERE id = ?';

    db.query(sql, [jobId], (err, result) => {
        if (err) {
            console.error('Delete job error:', err);

            if (
                err.code === 'ER_ROW_IS_REFERENCED_2' ||
                err.code === 'ER_ROW_IS_REFERENCED'
            ) {
                return res.status(409).json({
                    message: 'This job has applications. Handle those applications before deleting this job.'
                });
            }

            return res.status(500).json({
                message: 'Error deleting job'
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Job not found'
            });
        }

        res.json({
            message: 'Job deleted successfully'
        });
    });
});

// Normal User Registration
app.post('/api/register', async (req, res) => {
    const { full_name, email, password } = req.body;

    if (!full_name || !email || !password) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO users (full_name, email, password)
            VALUES (?, ?, ?)
        `;

        db.query(sql, [full_name, email, hashedPassword], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({
                        message: 'Email already registered'
                    });
                }

                console.error('Registration database error:', err);

                return res.status(500).json({
                    message: 'Registration failed'
                });
            }

            res.status(201).json({
                message: 'Registration successful'
            });
        });
    } catch (error) {
        console.error('Registration error:', error);

        res.status(500).json({
            message: 'Server error during registration'
        });
    }
});

// Admin Registration
app.post('/api/admin-register', (req, res) => {
    const { fullName, email, password, adminKey } = req.body;

    if (!fullName || !email || !password || !adminKey) {
        return res.status(400).json({
            message: 'Please fill in all fields.'
        });
    }

    if (!ADMIN_REGISTRATION_KEY) {
        return res.status(500).json({
            message: 'Admin registration is not configured.'
        });
    }

    if (adminKey !== ADMIN_REGISTRATION_KEY) {
        return res.status(403).json({
            message: 'Invalid Admin Registration Key.'
        });
    }

    const checkSql = 'SELECT id FROM users WHERE email = ?';

    db.query(checkSql, [email], async (err, results) => {
        if (err) {
            console.error('Admin email check error:', err);

            return res.status(500).json({
                message: 'Database error.'
            });
        }

        if (results.length > 0) {
            return res.status(409).json({
                message: 'Email already registered.'
            });
        }

        try {
            const hashedPassword = await bcrypt.hash(password, 10);

            const insertSql = `
                INSERT INTO users (full_name, email, password, role)
                VALUES (?, ?, ?, 'admin')
            `;

            db.query(
                insertSql,
                [fullName, email, hashedPassword],
                (err, result) => {
                    if (err) {
                        console.error('Admin registration error:', err);

                        return res.status(500).json({
                            message: 'Admin registration failed.'
                        });
                    }

                    res.status(201).json({
                        message: 'Admin registered successfully.',
                        adminId: result.insertId
                    });
                }
            );
        } catch (error) {
            console.error('Admin registration error:', error);

            res.status(500).json({
                message: 'Server error during registration.'
            });
        }
    });
});

// Login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: 'Email and password are required'
        });
    }

    const sql = 'SELECT * FROM users WHERE email = ?';

    db.query(sql, [email], async (err, results) => {
        if (err) {
            console.error('Login database error:', err);

            return res.status(500).json({
                message: 'Login failed'
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const user = results[0];

        try {
            const passwordMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!passwordMatch) {
                return res.status(401).json({
                    message: 'Invalid email or password'
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    email: user.email,
                    role: user.role
                },
                JWT_SECRET,
                { expiresIn: '1h' }
            );

            res.json({
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    full_name: user.full_name,
                    email: user.email,
                    role: user.role
                }
            });
        } catch (error) {
            console.error('Login error:', error);

            res.status(500).json({
                message: 'Server error during login'
            });
        }
    });
});

// Submit Job Application with Resume Upload
app.post(
    '/api/applications',
    authenticateToken,
    upload.single('resume'),
    (req, res) => {
        const {
            job_id,
            applicant_name,
            email,
            phone,
            cover_letter
        } = req.body;

        const user_id = req.user.id;

        if (!job_id || !applicant_name || !email || !phone) {
            if (req.file) {
                fs.unlink(req.file.path, () => {});
            }

            return res.status(400).json({
                message: 'Please fill in all required fields'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: 'Please upload your resume'
            });
        }

        const resume_filename = req.file.filename;

        const checkSql = `
            SELECT id FROM applications
            WHERE user_id = ? AND job_id = ?
        `;

        db.query(checkSql, [user_id, job_id], (err, results) => {
            if (err) {
                fs.unlink(req.file.path, () => {});

                console.error('Application check error:', err);

                return res.status(500).json({
                    message: 'Error checking application'
                });
            }

            if (results.length > 0) {
                fs.unlink(req.file.path, () => {});

                return res.status(409).json({
                    message: 'You have already applied for this job.'
                });
            }

            const insertSql = `
                INSERT INTO applications
                (job_id, user_id, applicant_name, email, phone,
                cover_letter, resume_filename)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;

            db.query(
                insertSql,
                [
                    job_id,
                    user_id,
                    applicant_name,
                    email,
                    phone,
                    cover_letter || '',
                    resume_filename
                ],
                (err, result) => {
                    if (err) {
                        fs.unlink(req.file.path, () => {});

                        console.error('Application insert error:', err);

                        return res.status(500).json({
                            message: 'Error submitting application'
                        });
                    }

                    res.status(201).json({
                        message: 'Application submitted successfully',
                        applicationId: result.insertId,
                        resume: resume_filename
                    });
                }
            );
        });
    }
);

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
            console.error('Fetch applications error:', err);

            return res.status(500).json({
                message: 'Error fetching applications'
            });
        }

        res.json(results);
    });
});

// Admin - Get All Applications
app.get(
    '/api/admin/applications',
    authenticateToken,
    authenticateAdmin,
    (req, res) => {
        const sql = `
            SELECT
                applications.*,
                jobs.title AS job_title,
                jobs.company AS company_name,
                jobs.location AS job_location
            FROM applications
            JOIN jobs ON applications.job_id = jobs.id
            ORDER BY applications.applied_at DESC
        `;

        db.query(sql, (err, results) => {
            if (err) {
                console.error('Admin fetch applications error:', err);

                return res.status(500).json({
                    message: 'Error fetching applications'
                });
            }

            res.json(results);
        });
    }
);

// Delete Application and Resume File
app.delete('/api/applications/:id', authenticateToken, (req, res) => {
    const applicationId = req.params.id;
    const user_id = req.user.id;

    const selectSql = `
        SELECT resume_filename
        FROM applications
        WHERE id = ? AND user_id = ?
    `;

    db.query(selectSql, [applicationId, user_id], (err, results) => {
        if (err) {
            console.error('Find application error:', err);

            return res.status(500).json({
                message: 'Error finding application'
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: 'Application not found'
            });
        }

        const resumeFilename = results[0].resume_filename;

        const deleteSql = `
            DELETE FROM applications
            WHERE id = ? AND user_id = ?
        `;

        db.query(deleteSql, [applicationId, user_id], (err, result) => {
            if (err) {
                console.error('Delete application error:', err);

                return res.status(500).json({
                    message: 'Error deleting application'
                });
            }

            if (resumeFilename) {
                const resumePath = path.join(
                    uploadsDirectory,
                    resumeFilename
                );

                fs.unlink(resumePath, (fileErr) => {
                    if (fileErr && fileErr.code !== 'ENOENT') {
                        console.error('Resume deletion error:', fileErr);
                    }
                });
            }

            res.json({
                message: 'Application deleted successfully'
            });
        });
    });
});

// Multer and General Error Handler
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                message: 'Resume size must not exceed 5MB'
            });
        }

        return res.status(400).json({
            message: err.message
        });
    }

    if (err) {
        console.error('Server error:', err);

        return res.status(400).json({
            message: err.message || 'Request error'
        });
    }

    next();
});

// Start Server
console.log('Database host:', process.env.DB_HOST);
console.log('Database port:', process.env.DB_PORT);

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});