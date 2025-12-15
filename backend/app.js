// backend/app.js

const express = require('express');
const mysql = require('mysql2/promise'); // Menggunakan mysql2/promise untuk async/await
const app = express();
const PORT = process.env.PORT || 3000;

// Variabel Lingkungan dari docker-compose.yml
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'tasksdb';
const SERVER_ID = process.env.HOSTNAME || 'Localhost';

let pool; // Connection Pool

app.use(express.json());

// --- Fungsi Inisialisasi Database ---
async function initializeDB() {
    try {
        // 1. Buat Connection Pool
        pool = await mysql.createPool({
            host: DB_HOST,
            user: DB_USER,
            password: DB_PASSWORD,
            database: DB_NAME,
            waitForConnections: true,
            connectionLimit: 10
        });

        console.log('Database pool connected successfully.');

        // 2. Buat tabel jika belum ada
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS tasks (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                completed BOOLEAN DEFAULT FALSE
            );
        `;
        await pool.query(createTableQuery);
        console.log('Tasks table checked/created.');

        // 3. Jalankan Server
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT} with DB: ${DB_NAME}`);
        });

    } catch (error) {
        console.error('Failed to initialize database or start server:', error.message);
        // Exit jika koneksi DB gagal agar Docker dapat mencoba restart
        process.exit(1); 
    }
}

// --- Endpoint API (Mengganti Logika CRUD) ---

// STATUS
app.get('/status', (req, res) => {
    res.json({
        status: "OK",
        server_id: SERVER_ID,
        timestamp: new Date().toISOString(),
        db_status: pool ? "Connected" : "Error"
    });
});

// GET ALL
app.get('/api/tasks', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, title, completed FROM tasks ORDER BY id ASC');
        res.json(rows);
    } catch (error) {
        console.error("Error fetching tasks:", error);
        res.status(500).json({ message: "Database Error" });
    }
});

// POST CREATE
app.post('/api/tasks', async (req, res) => {
    const { title } = req.body;
    if (!title) return res.status(400).json({ message: "Title is required" });

    try {
        const [result] = await pool.query(
            'INSERT INTO tasks (title, completed) VALUES (?, FALSE)', 
            [title]
        );
        const newTask = { id: result.insertId, title, completed: false };
        res.status(201).json(newTask);
    } catch (error) {
        console.error("Error creating task:", error);
        res.status(500).json({ message: "Database Error" });
    }
});

// GET BY ID (Opsional, tapi praktik bagus)
app.get('/api/tasks/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const [rows] = await pool.query('SELECT id, title, completed FROM tasks WHERE id = ?', [id]);
        if (rows.length === 0) return res.status(404).json({ message: "Task not found" });
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Database Error" });
    }
});

// UPDATE
app.put('/api/tasks/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { title, completed } = req.body;

    // Membuat objek update dinamis
    let updates = [];
    let values = [];
    if (title !== undefined) {
        updates.push('title = ?');
        values.push(title);
    }
    if (completed !== undefined) {
        updates.push('completed = ?');
        // MySQL/MariaDB menggunakan 1/0 untuk BOOLEAN
        values.push(completed ? 1 : 0); 
    }

    if (updates.length === 0) return res.status(400).json({ message: "No fields to update" });
    
    values.push(id); // ID adalah parameter terakhir untuk WHERE

    const updateQuery = `UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`;

    try {
        const [result] = await pool.query(updateQuery, values);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Task not found" });

        // Ambil data yang baru di-update untuk dikembalikan
        const [updatedRows] = await pool.query('SELECT id, title, completed FROM tasks WHERE id = ?', [id]);
        res.json(updatedRows[0]);
    } catch (error) {
        console.error("Error updating task:", error);
        res.status(500).json({ message: "Database Error" });
    }
});

// DELETE
app.delete('/api/tasks/:id', async (req, res) => {
    const id = parseInt(req.params.id);

    try {
        const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Task not found" });
        
        res.status(204).send();
    } catch (error) {
        console.error("Error deleting task:", error);
        res.status(500).json({ message: "Database Error" });
    }
});

// --- Mulai Inisialisasi ---
initializeDB();