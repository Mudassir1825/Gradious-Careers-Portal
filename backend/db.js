import mysql from 'mysql2';

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

connection.connect((error) => {
    if (error) {
        console.log('MySQL connection failed:', error);
        return;
    }

    console.log('Connected to MySQL database successfully!');
});

export default connection;