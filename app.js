const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");
const search = document.getElementById("search");

const count = document.getElementById("count");
const emptyMessage = document.getElementById("empty-message");
const clearButton = document.getElementById("clear-completed");
const themeButton = document.getElementById("theme-toggle");

const totalCount = document.getElementById("total-count");
const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");

const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");

const filterButtons = document.querySelectorAll("[data-filter]");

const STORAGE_KEY = "taskflow_tasks";
const THEME_KEY = "taskflow_theme";

let tasks = load();
let currentFilter = "all";

// Load saved tasks
function load() {
    try {
        const data = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        if (!Array.isArray(data)) {
            return [];
        }

        return data.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.text === "string" &&
            typeof task.done === "boolean"
        );

    } catch (error) {
        console.error("Load error:", error);
        return [];
    }
}

// Save tasks
function save() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );
    } catch (error) {
        console.error("Save error:", error);
        alert("Unable to save tasks in browser storage.");
    }
}

// Update dashboard statistics
function updateStats() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.done
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalCount.textContent = total;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;

    progressBar.style.width = percentage + "%";
    progressText.textContent = percentage + "%";

    count.textContent =
        `${pending} ${pending === 1 ? "task" : "tasks"} left`;

    clearButton.disabled = completed === 0;
}

// Display tasks
function render() {
    list.innerHTML = "";

    const query = search.value.trim().toLowerCase();

    const filteredTasks = tasks.filter(task => {
        const matchesSearch =
            task.text.toLowerCase().includes(query);

        let matchesFilter = true;

        if (currentFilter === "active") {
            matchesFilter = !task.done;
        }

        if (currentFilter === "done") {
            matchesFilter = task.done;
        }

        return matchesSearch && matchesFilter;
    });

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.dataset.id = task.id;

        if (task.done) {
            li.classList.add("done");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.dataset.action = "toggle";

        checkbox.setAttribute(
            "aria-label",
            "Toggle completion: " + task.text
        );

        const label = document.createElement("span");
        label.className = "task-text";
        label.textContent = task.text;

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";
        editBtn.dataset.action = "edit";

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.dataset.action = "delete";

        li.append(checkbox, label, editBtn, deleteBtn);
        list.appendChild(li);
    });

    emptyMessage.hidden = filteredTasks.length > 0;

    emptyMessage.textContent = tasks.length === 0
        ? "No tasks yet. Add your first task!"
        : "No matching tasks found.";

    filterButtons.forEach(button => {
        const selected =
            button.dataset.filter === currentFilter;

        button.classList.toggle("selected", selected);
        button.setAttribute("aria-pressed", selected);
    });

    updateStats();
}

// Add a new task
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = input.value.trim();

    if (!text) {
        input.focus();
        return;
    }

    tasks.push({
        id: Date.now().toString() + "-" +
            Math.random().toString(36).slice(2),
        text: text,
        done: false
    });

    input.value = "";
    search.value = "";
    currentFilter = "all";

    save();
    render();
    input.focus();
});

// Complete, edit and delete tasks
list.addEventListener("click", function(event) {
    const action = event.target.dataset.action;

    if (!action) return;

    const li = event.target.closest("li");

    if (!li) return;

    const id = li.dataset.id;
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    if (action === "toggle") {
        task.done = event.target.checked;
    }

    if (action === "edit") {
        const updated = prompt("Edit your task:", task.text);

        if (updated === null) return;

        const newText = updated.trim();

        if (!newText || newText.length > 200) {
            alert("Enter a task between 1 and 200 characters.");
            return;
        }

        task.text = newText;
    }

    if (action === "delete") {
        if (!confirm("Delete this task?")) return;

        tasks = tasks.filter(item => item.id !== id);
    }

    save();
    render();
});

// Filter tasks
filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = button.dataset.filter;
        render();
    });
});

// Search tasks
search.addEventListener("input", render);

// Clear completed tasks
clearButton.addEventListener("click", function() {
    if (!confirm("Clear all completed tasks?")) return;

    tasks = tasks.filter(task => !task.done);

    save();
    render();
});

// Apply theme
function applyTheme(theme) {
    const isDark = theme === "dark";

    document.body.classList.toggle("dark", isDark);

    themeButton.textContent = isDark
        ? "Light Mode"
        : "Dark Mode";
}

// Load saved theme
try {
    applyTheme(localStorage.getItem(THEME_KEY) || "light");
} catch (error) {
    applyTheme("light");
}

// Switch theme
themeButton.addEventListener("click", function() {
    const theme = document.body.classList.contains("dark")
        ? "light"
        : "dark";

    applyTheme(theme);

    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
        console.error("Theme save error:", error);
    }
});

// Initial display
render();
