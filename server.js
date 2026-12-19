
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const dataFile = path.join(__dirname, "tasks.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Create database file if it does not exist
if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]");
}

// Read tasks
function getTasks() {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

// Save tasks
function saveTasks(tasks) {
    fs.writeFileSync(dataFile, JSON.stringify(tasks, null, 2));
}

// API 1: Get all tasks
app.get("/api/tasks", (req, res) => {
    res.json(getTasks());
});

// API 2: Add a new task
app.post("/api/tasks", (req, res) => {
    const { title, subject } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Task title is required"
        });
    }

    const tasks = getTasks();

    const newTask = {
        id: crypto.randomUUID(),
        title: title.trim(),
        subject: (subject || "General").trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks(tasks);

    res.status(201).json(newTask);
});

// API 3: Update task status
app.patch("/api/tasks/:id", (req, res) => {
    const tasks = getTasks();

    const task = tasks.find(
        item => item.id === req.params.id
    );

    if (!task) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    task.completed = !task.completed;

    saveTasks(tasks);
    res.json(task);
});

// API 4: Delete task
app.delete("/api/tasks/:id", (req, res) => {
    const tasks = getTasks();

    const updatedTasks = tasks.filter(
        item => item.id !== req.params.id
    );

    if (tasks.length === updatedTasks.length) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    saveTasks(updatedTasks);

    res.json({
        message: "Task deleted successfully"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
