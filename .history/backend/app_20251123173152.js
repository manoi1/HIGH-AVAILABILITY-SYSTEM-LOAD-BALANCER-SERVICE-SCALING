// app.js

const express = require('express');
let { tasks, getNextId } = require('./data');
const app = express();
const PORT = process.env.PORT || 3000;

// BARIS TAMBAHAN: Dapatkan ID Server dari environment variable
const SERVER_ID = process.env.HOSTNAME || 'Localhost'; 
// Kita gunakan HOSTNAME karena Docker Compose secara otomatis mengisi variabel ini

// Middleware untuk parsing JSON body
app.use(express.json());

// ------------------------------------
// 🎯 Endpoint Khusus: Health Check/Status (No. 6)
// ------------------------------------
app.get('/status', (req, res) => {
    // Menampilkan pesan sukses dan port yang sedang digunakan
    res.json({ 
        status: 'OK',
        server_id: SERVER_ID, 
        message: `Backend service is running on port ${PORT}`,
        server_port: PORT,
        timestamp: new Date().toISOString()
    });
});

// ------------------------------------
// 📝 Endpoint CRUD: /api/tasks
// ------------------------------------

// 1. GET /api/tasks (Read All)
app.get('/api/tasks', (req, res) => {
    res.json(tasks);
});

// 2. POST /api/tasks (Create)
app.post('/api/tasks', (req, res) => {
    const { title } = req.body;
    if (!title) {
        return res.status(400).json({ message: 'Title is required' });
    }

    const newTask = {
        id: getNextId(),
        title,
        completed: false
    };

    tasks.push(newTask);
    res.status(201).json(newTask);
});

// 3. GET /api/tasks/:id (Read Specific)
app.get('/api/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const task = tasks.find(t => t.id === id);

    if (task) {
        res.json(task);
    } else {
        res.status(404).json({ message: 'Task not found' });
    }
});

// 4. PUT /api/tasks/:id (Update)
app.put('/api/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { title, completed } = req.body;
    const taskIndex = tasks.findIndex(t => t.id === id);

    if (taskIndex !== -1) {
        // Hanya update properti yang diberikan
        if (title !== undefined) tasks[taskIndex].title = title;
        if (completed !== undefined) tasks[taskIndex].completed = completed;
        
        res.json(tasks[taskIndex]);
    } else {
        res.status(404).json({ message: 'Task not found' });
    }
});

// 5. DELETE /api/tasks/:id (Delete)
app.delete('/api/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const initialLength = tasks.length;
    
    // Filter array, hanya menyisakan item yang ID-nya TIDAK cocok
    tasks = tasks.filter(t => t.id !== id);

    if (tasks.length < initialLength) {
        res.status(204).send(); // 204 No Content untuk sukses delete
    } else {
        res.status(404).json({ message: 'Task not found' });
    }
});


// Menjalankan server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});