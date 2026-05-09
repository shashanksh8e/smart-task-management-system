const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const statusFilter = document.getElementById("statusFilter");
const refreshBtn = document.getElementById("refreshBtn");
const toast = document.getElementById("toast");
const socketStatus = document.getElementById("socketStatus");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const editModalBackdrop = document.getElementById("editModalBackdrop");
const editTaskForm = document.getElementById("editTaskForm");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const editTaskId = document.getElementById("editTaskId");
const editTitle = document.getElementById("editTitle");
const editDescription = document.getElementById("editDescription");
const editPriority = document.getElementById("editPriority");
const editStatus = document.getElementById("editStatus");

let allTasks = [];

function escapeHtml(unsafe) {
  if (!unsafe) return "";
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.className = `toast show ${isError ? "error" : "success"}`;
  setTimeout(() => {
    toast.className = "toast";
  }, 2600);
}

function applyTheme(theme) {
  document.body.classList.toggle("theme-dark", theme === "dark");
  themeToggleBtn.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
  localStorage.setItem("theme", theme);
}

function initializeTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);
}

function openEditModal(task) {
  editTaskId.value = task.id;
  editTitle.value = task.title;
  editDescription.value = task.description || "";
  editPriority.value = task.priority;
  editStatus.value = task.status;
  editModalBackdrop.classList.remove("hidden");
}

function closeEditModal() {
  editModalBackdrop.classList.add("hidden");
  editTaskForm.reset();
}

function applyEntryAnimations() {
  const animatedSections = document.querySelectorAll(".hero, .stats-grid, .card");
  animatedSections.forEach((section, index) => {
    section.classList.add("reveal");
    section.style.animationDelay = `${index * 70}ms`;
  });
}

function formatDate(dateString) {
  try {
    return new Date(dateString).toLocaleString();
  } catch (e) {
    return dateString;
  }
}

function getFilteredTasks() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedPriority = priorityFilter.value;
  const selectedStatus = statusFilter.value;

  return allTasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(query);
    const matchesPriority =
      selectedPriority === "All" || task.priority === selectedPriority;
    const matchesStatus = selectedStatus === "All" || task.status === selectedStatus;
    return matchesSearch && matchesPriority && matchesStatus;
  });
}

async function fetchTasks() {
  const res = await fetch("/api/tasks");
  if (!res.ok) {
    showToast("Could not load tasks.", true);
    return;
  }
  const tasks = await res.json();
  allTasks = tasks;
  renderTasks(getFilteredTasks());
}

async function fetchAnalytics() {
  const res = await fetch("/api/analytics");
  if (!res.ok) {
    showToast("Could not load analytics.", true);
    return;
  }
  const analytics = await res.json();

  document.getElementById("totalTasks").innerText = analytics.total_tasks;
  document.getElementById("completedTasks").innerText = analytics.completed_tasks;
  document.getElementById("pendingTasks").innerText = analytics.pending_tasks;
  document.getElementById("completionPercentage").innerText = analytics.completion_percentage;
}

function renderTasks(tasks) {
  if (!tasks.length) {
    taskList.innerHTML = `
      <div class="empty-state">
        <h4>No tasks found</h4>
        <p>Create a task or adjust filters to see results.</p>
      </div>
    `;
    return;
  }

  taskList.innerHTML = tasks
    .map(
      (task) => `
      <div class="task-item ${task.status === "Completed" ? "task-completed" : ""}">
        <div class="task-content">
          <h4>${escapeHtml(task.title)}</h4>
          <p>${escapeHtml(task.description || "No description")}</p>
          <div class="meta-row">
            <span class="chip priority-${task.priority.toLowerCase()}">${escapeHtml(task.priority)}</span>
            <span class="chip status-${task.status.toLowerCase()}">${escapeHtml(task.status)}</span>
            <span class="task-date">Created: ${formatDate(task.created_date)}</span>
          </div>
        </div>
        <div class="task-actions">
          <button class="btn btn-small btn-secondary" onclick="editTask(${task.id})">Edit</button>
          <button class="btn btn-small btn-success" onclick="toggleTaskStatus(${task.id})">${
            task.status === "Completed" ? "Mark Pending" : "Complete"
          }</button>
          <button class="btn btn-small btn-danger" onclick="deleteTask(${task.id})">Delete</button>
        </div>
      </div>
    `
    )
    .join("");
}

taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    title: document.getElementById("title").value.trim(),
    description: document.getElementById("description").value.trim(),
    priority: document.getElementById("priority").value,
    status: document.getElementById("status").value,
  };

  if (!payload.title) {
    alert("Title is required.");
    return;
  }

  const res = await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json();
    showToast(err.error || "Failed to add task.", true);
    return;
  }

  taskForm.reset();
  document.getElementById("priority").value = "Medium";
  document.getElementById("status").value = "Pending";
  showToast("Task added successfully.");
});

async function toggleTaskStatus(id) {
  const task = allTasks.find((item) => item.id === id);
  if (!task) return;

  const nextStatus = task.status === "Completed" ? "Pending" : "Completed";
  const res = await fetch(`/api/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: nextStatus }),
  });
  if (!res.ok) {
    showToast("Failed to update task.", true);
    return;
  }
  showToast("Task updated.");
}

async function editTask(id) {
  const task = allTasks.find((item) => item.id === id);
  if (!task) return;
  openEditModal(task);
}

async function deleteTask(id) {
  const confirmed = confirm("Delete this task permanently?");
  if (!confirmed) return;

  const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
  if (!res.ok) {
    showToast("Failed to delete task.", true);
    return;
  }
  showToast("Task deleted.");
}

const socket = io();
socket.on("task_updated", async () => {
  await fetchTasks();
  await fetchAnalytics();
});
socket.on("connect", () => {
  socketStatus.textContent = "Live updates connected";
});
socket.on("disconnect", () => {
  socketStatus.textContent = "Live updates disconnected";
});

function handleFilterChange() {
  renderTasks(getFilteredTasks());
}

searchInput.addEventListener("input", handleFilterChange);
priorityFilter.addEventListener("change", handleFilterChange);
statusFilter.addEventListener("change", handleFilterChange);
refreshBtn.addEventListener("click", async () => {
  await fetchTasks();
  await fetchAnalytics();
  showToast("Data refreshed.");
});
themeToggleBtn.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("theme-dark") ? "light" : "dark";
  applyTheme(nextTheme);
});
cancelEditBtn.addEventListener("click", closeEditModal);
editModalBackdrop.addEventListener("click", (event) => {
  if (event.target === editModalBackdrop) {
    closeEditModal();
  }
});
editTaskForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const id = Number(editTaskId.value);
  const payload = {
    title: editTitle.value.trim(),
    description: editDescription.value.trim(),
    priority: editPriority.value,
    status: editStatus.value,
  };

  if (!payload.title) {
    showToast("Title is required.", true);
    return;
  }

  const res = await fetch(`/api/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    showToast("Failed to edit task.", true);
    return;
  }

  closeEditModal();
  showToast("Task edited successfully.");
});

window.addEventListener("load", async () => {
  initializeTheme();
  applyEntryAnimations();
  await fetchTasks();
  await fetchAnalytics();
});
