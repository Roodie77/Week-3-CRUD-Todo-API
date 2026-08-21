require('dotenv').config();

const express = require('express');
const validateTodo = require('./Middlewares/validator');
const validateTodoPatch = require('./Middlewares/validatetodopatch');
const errorHandler = require('./Middlewares/errorhandler');
const cors = require('cors');
const logrequest = require('./Middlewares/logger');
const helmet = require('helmet');
const app = express();

// Enable CORS for all routes (important for frontend + deployment)
app.use(cors());
app.use(helmet());
app.use(logrequest); // Custom logger middleware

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

// GET active todos
app.get('/todos/active', (req, res) => {
    const activeTodos = todos.filter(todo => todo.completed === false);
    res.status(200).json(activeTodos);
});

// GET one todo by ID
app.get('/todos/:id', (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
            throw new Error('Invalid todo ID');
        }
        
        const todo = todos.find(todo => todo.id === id);

        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }

        res.status(200).json(todo);
    } catch (error) {
        next(error);
    }
});



// POST new todo
app.post('/todos', validateTodo, (req, res, next) => {
    try {
        console.log(req.body);
        
        const { task } = req.body || {};

    if (typeof task !== 'string' || task.trim().length <= 2) {
        return res.status(400).json({ message: 'please provide the task'
             });
    }

    const newTodo = {
        id: todos.length + 1,
        ...req.body
    };
    todos.push(newTodo);
    res.status(201).json(newTodo);
    } catch (error) {
        next(error);
    }
});

// PATCH update todo
app.patch('/todos/:id', validateTodoPatch, (req, res, next) => {
    try {const id = parseInt(req.params.id);
    const todo = todos.find(t => t.id === id);

    if (!todo) {
        return res.status(404).json({ message: 'Todo not found' });
    }

    Object.assign(todo, req.body);
    res.status(200).json(todo);
} catch (error) {
    next(error);
}
});

// DELETE todo
app.delete('/todos/:id', (req, res, next) => {
    try {
        const id = parseInt(req.params.id);
        const initialLength = todos.length;

    todos = todos.filter(t => t.id !== id);

    if (todos.length === initialLength) {
        return res.status(404).json({ error: 'Todo not found' });
    }

    res.status(204).send();
    
} catch (error) {
    next(error);
}
});

// Error handler must be registered after all routes.
app.use(errorHandler);


// ====================== START SERVER ======================
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`✅ Server listening on port ${PORT}`);
});