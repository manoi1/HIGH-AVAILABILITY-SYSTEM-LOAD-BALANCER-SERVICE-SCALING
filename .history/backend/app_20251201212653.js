// app.js
const express = require('express');
let { tasks, getNextId } = require('./data');
const app = express();
const PORT = process.env.PORT || 3000;

const SERVER_ID = process.env.HOSTNAME || 'Localhost';

app.use(express.json());

// STATUS
app.get('/status', (req, res) => {
    res.json({
        status: "OK",
        server_id: SERVER_ID,
        timestamp: new Date().toISOString()
    });
});

// GET ALL
app.get('/api/tasks', (req, res) => {
    res.json(tasks);
});

// POST CREATE
app.post('/api/tasks', (req, res) => {
    const { title } = req.body;
    if (!title) return res.status(400).json({ message: "Title is required" });

    const newTask = {
        id: getNextId(),
        title,
        completed: false
    };

    tasks.push(newTask);
    res.status(201).json(newTask);
});

// GET BY ID
app.get('/api/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const task = tasks.find(t => t.id === id);

    if (!task) return res.status(404).json({ message: "Task not found" });

    res.json(task);
});

// UPDATE
app.put('/api/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { title, completed } = req.body;

    const task = tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (title !== undefined) task.title = title;
    if (completed !== undefined) task.completed = completed;

    res.json(task);
});

// DELETE
app.delete('/api/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);

    const exists = tasks.some(t => t.id === id);
    if (!exists) return res.status(404).json({ message: "Task not found" });

    tasks = tasks.filter(t => t.id !== id);

    res.status(204).send();
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
