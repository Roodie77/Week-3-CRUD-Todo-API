require('dotenv').config();

const express = require('express');
const validateTodo = require('./Middlewares/validator');
const validateTodoPatch = require('./Middlewares/validatetodopatch');
const errorHandler = require('./Middlewares/errorhandler');
const cors = require('cors');
const logrequest = require('./Middlewares/logger');
const helmet = require('helmet');
const app = express();
const connectDB = require('./database/db'); // Connect to MongoDB

const Todo = require("./models/todo.model");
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



// GET all todos
app.get('/todos', async (req, res, next) => {
    try {
        const todos = await Todo.find().sort({ createdAt: -1 });
        res.status(200).json(todos);
    } catch (error) {
        next(error);
    }
});

// GET active todos
app.get('/todos/active',async (req, res,next) => {
    try {
        const activeTodos = await Todo.find({ completed: false });
        res.status(200).json(activeTodos);
    } catch (error) {
        next(error);
    }
});

// GET one todo by ID
app.get('/todos/:id', async (req, res, next) => {
    try {
        const todo = await Todo.findById(req.params.id);

        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }

        res.status(200).json(todo);
    } catch (error) {
        next(error);
    }
});



// POST new todo
app.post('/todos', validateTodo, async (req, res, next) => {
    try {
        const { task, completed = false } = req.body;
        const newTodo = await Todo.create({ task, completed });
        res.status(201).json(newTodo);
    } catch (error) {
        next(error);
    }
});

// PATCH update todo
app.patch('/todos/:id', validateTodoPatch, async (req, res, next) => {
    try {
        const updatedTodo = await Todo.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!updatedTodo) {
            return res.status(404).json({ message: 'Todo not found' });
        }

        res.status(200).json(updatedTodo);
    } catch (error) {
        next(error);
    }
});

// DELETE todo
app.delete('/todos/:id', async (req, res, next) => {
    try {
        const deletedTodo = await Todo.findByIdAndDelete(req.params.id);

        if (!deletedTodo) {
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
const PORT = process.env.PORT || 5000;



const start = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`✅ Server listening on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};
start();