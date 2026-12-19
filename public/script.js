
const API = "/api/tasks";

// HTML elements
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");

const taskTitle = document.getElementById("taskTitle");
const taskSubject = document.getElementById("taskSubject");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");
const taskCount = document.getElementById("taskCount");

// Load all tasks from backend
async function loadTasks() {
    try {
        const response = await fetch(API);

        if (!response.ok) {
            throw new Error("Unable to fetch tasks");
        }

        const tasks = await response.json();

        renderTasks(tasks);
        updateStats(tasks);

    } catch (error) {
        console.error(error);

        taskList.innerHTML = `
            <p class="empty">
                Unable to load tasks. Please refresh the page.
            </p>
        `;
    }
}

// Display tasks
function renderTasks(tasks) {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML = `
            <p class="empty">
                No tasks yet. Add your first task!
            </p>
        `;
        return;
    }

    tasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        if (task.completed) {
            item.classList.add("done");
        }

        // Task information
        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const subject = document.createElement("p");
        subject.textContent = "Subject: " + (task.subject || "General");

        info.append(title, subject);

        // Action buttons
        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent = task.completed ? "Undo" : "Done";

        completeButton.addEventListener("click", () => {
            toggleTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.append(completeButton, deleteButton);
        item.append(info, actions);

        taskList.appendChild(item);
    });
}

// Update dashboard statistics
function updateStats(tasks) {
    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = tasks.length - completed;

    totalTasks.textContent = tasks.length;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    if (taskCount) {
        taskCount.textContent =
            tasks.length + (tasks.length === 1 ? " Task" : " Tasks");
    }
}

// Add a new task
taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = taskTitle.value.trim();
    const subject = taskSubject.value.trim();

    if (!title) {
        alert("Please enter a task name.");
        return;
    }

    const addButton = taskForm.querySelector(".add-button");
    addButton.disabled = true;
    addButton.textContent = "Adding...";

    try {
        const response = await fetch(API, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                title,
                subject
            })
        });

        if (!response.ok) {
            throw new Error("Unable to add task");
        }

        taskForm.reset();
        await loadTasks();

    } catch (error) {
        alert(error.message);
    } finally {
        addButton.disabled = false;
        addButton.textContent = "+ Add Task";
    }
});

// Complete or undo a task
async function toggleTask(id) {
    try {
        const response = await fetch(`${API}/${id}`, {
            method: "PATCH"
        });

        if (!response.ok) {
            throw new Error("Unable to update task");
        }

        await loadTasks();

    } catch (error) {
        alert(error.message);
    }
}

// Delete a task
async function deleteTask(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete task");
        }

        await loadTasks();

    } catch (error) {
        alert(error.message);
    }
}

// Load tasks when page opens
loadTasks();
