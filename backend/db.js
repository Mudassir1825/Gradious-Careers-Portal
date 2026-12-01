import 'dotenv/config';
import mysql from 'mysql2';
const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: {
        rejectUnauthorized: false
    }
});

connection.connect((error) => {
    if (error) {
        console.log('MySQL connection failed:', error);
        return;
    }

    console.log('Connected to MySQL database successfully!');

    // Create users table
    connection.query(`
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            full_name VARCHAR(100) NOT NULL,
            email VARCHAR(150) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(20) DEFAULT 'candidate',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.log('Users table error:', err);
        } else {
            console.log('Users table ready!');
        }
    });

    // Create jobs table
    connection.query(`
        CREATE TABLE IF NOT EXISTS jobs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(100) NOT NULL,
            company VARCHAR(100) NOT NULL,
            location VARCHAR(100) NOT NULL,
            job_type VARCHAR(50),
            experience VARCHAR(50),
            salary VARCHAR(100),
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.log('Jobs table error:', err);
        } else {
            console.log('Jobs table ready!');
        }
    });

    // Create applications table
    connection.query(`
        CREATE TABLE IF NOT EXISTS applications (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            job_id INT NOT NULL,
            applicant_name VARCHAR(100) NOT NULL,
            email VARCHAR(150) NOT NULL,
            phone VARCHAR(15) NOT NULL,
            cover_letter TEXT,
            resume_filename VARCHAR(255),
            status VARCHAR(50) DEFAULT 'Pending',
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) {
            console.log('Applications table error:', err);
        } else {
            console.log('Applications table ready!');
        }
    });
});

export default connection;