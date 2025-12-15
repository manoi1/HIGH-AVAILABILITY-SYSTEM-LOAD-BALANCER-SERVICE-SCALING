const express = require('express');
const mysql = require('mysql2/promise');
const app = express();
const PORT = process.env.PORT || 3000;

// Ambil variabel env dari Docker
const DB_HOST = process.env.DB_HOST;
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME;

const SERVER_ID = process.env.HOSTNAME || 'Localhost';

app.use(express.json());

// Buat koneksi pool
const pool = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME
});

// Health Check
app.get('/status', (req, res) => {
    res.json({
        status: "OK",
        server_id: SERVER_ID,
        timestamp: new Date().toISOString()
    });
});

// GET ALL
app.get('/api/tasks', async (req, res) => {
    const [rows] = await pool.query("SELECT * FROM tasks");
    res.json(rows);
});

// POST CREATE
app.post('/api/tasks', async (req, res) => {
    const { title } = req.body;
    if (!title) return res.status(400).json({ message: "Title required" });

    const [result] = await pool.query(
        "INSERT INTO tasks (title) VALUES (?)",
        [title]
    );

    res.status(201).json({ id: result.insertId, title, completed: false });
});

// GET BY ID
app.get('/api/tasks/:id', async (req, res) => {
    const id = req.params.id;
    const [rows] = await pool.query("SELECT * FROM tasks WHERE id = ?", [id]);

    if (rows.length === 0) return res.status(404).json({ message: "Not found" });

    res.json(rows[0]);
});

// UPDATE
app.put('/api/tasks/:id', async (req, res) => {
    const id = req.params.id;
    const { title, completed } = req.body;

    const [result] = await pool.query(
        "UPDATE tasks SET title = COALESCE(?, title), completed = COALESCE(?, completed) WHERE id = ?",
        [title, completed, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });

    const [updated] = await pool.query("SELECT * FROM tasks WHERE id = ?", [id]);
    res.json(updated[0]);
});

// DELETE
app.delete('/api/tasks/:id', async (req, res) => {
    const id = req.params.id;

    const [result] = await pool.query("DELETE FROM tasks WHERE id = ?", [id]);

    if (result.affectedRows === 0) return res.status(404).json({ message: "Not found" });

    res.status(204).send();
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
