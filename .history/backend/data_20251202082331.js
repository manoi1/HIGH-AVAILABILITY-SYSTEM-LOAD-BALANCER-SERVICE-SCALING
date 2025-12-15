// data.js

let tasks = [
    { id: 1, title: 'Belajar 1 Bersama Teman Teman', completed: true },
    { id: 2, title: 'Belajar 2 Menerapkan CRUD', completed: false },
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