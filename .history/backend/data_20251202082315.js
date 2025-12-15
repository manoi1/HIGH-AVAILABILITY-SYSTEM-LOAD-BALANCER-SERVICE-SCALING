// data.js

let tasks = [
    { id: 1, title: 'Belajar 1 Bersama Teman Teman', completed: true },
    { id: 2, title: 'Implement CRUD endpoints', completed: false },
    { id: 3, title: 'Write initial API documentation', completed: false }
];
let nextId = tasks.length + 1;

function getNextId() {
    return nextId++;
}

module.exports = {
    tasks,
    getNextId
};