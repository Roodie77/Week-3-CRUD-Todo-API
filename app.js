require('dotenv').config();

const express = require('express');
const cors = require('cors');
const app = express();

// Enable CORS for all routes (important for frontend + deployment)
app.use(cors());

// Body parsing middleware
app.use(express.json());

// ====================== ROOT ROUTE ======================
app.get('/', (req, res) => {
    res.send(`
        <h1>✅ Week 3 CRUD Todo API is Running!</h1>
        <p>Go to <a href="/todos">/todos</a> to see all todos.</p>
        <p>Use POST to /todos to add new tasks.</p>
        <br>
        <p><strong>Available Routes:</strong></p>
        <ul>
            <li><strong>GET</strong> /todos - Get all todos</li>
            <li><strong>POST</strong> /todos - Add new todo</li>
            <li><strong>PATCH</strong> /todos/:id - Update todo</li>
            <li><strong>DELETE</strong> /todos/:id - Delete todo</li>
        </ul>
    `);
});

// ====================== TODOS ROUTES ======================

let todos = [
    { id: 1, task: 'learn node.js', completed: false },
    { id: 2, task: 'build CRUD API', completed: false }
];

// GET all todos
app.get('/todos', (req, res) => {
    res.status(200).json(todos);
});

// POST new todo
app.post('/todos', (req, res) => {
    const newTodo = {
        id: todos.length + 1,
        ...req.body
    };
    todos.push(newTodo);
    res.status(201).json(newTodo);
});

// PATCH update todo
app.patch('/todos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const todo = todos.find(t => t.id === id);

    if (!todo) {
        return res.status(404).json({ message: 'Todo not found' });
    }

    Object.assign(todo, req.body);
    res.status(200).json(todo);
});

// DELETE todo
app.delete('/todos/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const initialLength = todos.length;

    todos = todos.filter(t => t.id !== id);

    if (todos.length === initialLength) {
        return res.status(404).json({ error: 'Todo not found' });
    }

    res.status(204).send();
});

// ====================== START SERVER ======================
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`✅ Server listening on port ${PORT}`);
});