const API = "/api";
const TOKEN_KEY = "northstar_token";
const THEME_KEY = "northstar_theme";
const FILTERS_KEY = "northstar_task_filters";

const state = {
  user: null,
  projects: [],
  tasks: [],
  editTaskId: null,
  pagination: {
    page: 1,
    pages: 1,
    limit: 6,
    total: 0
  },
  filters: {
    search: "",
    status: "",
    priority: "",
    project: "",
    page: 1,
    limit: 6
  }
};

function getPage() {
  return document.body.dataset.page;
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function saveFilters() {
  localStorage.setItem(FILTERS_KEY, JSON.stringify(state.filters));
}

function restoreFilters() {
  try {
    const parsed = JSON.parse(localStorage.getItem(FILTERS_KEY) || "{}");
    state.filters = { ...state.filters, ...parsed };
  } catch (error) {
    state.filters = { ...state.filters };
  }
}

function getStoredTheme() {
  return localStorage.getItem(THEME_KEY) || "system";
}

function setStoredTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

function resolveTheme(theme) {
  if (theme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  return theme;
}

function applyTheme(theme) {
  const resolved = resolveTheme(theme);
  document.documentElement.dataset.theme = resolved;

  const toggle = document.getElementById("themeToggle");
  if (toggle) {
    toggle.textContent = resolved === "dark" ? "Light Mode" : "Dark Mode";
  }
}

function toggleTheme() {
  const current = getStoredTheme();
  const next = resolveTheme(current) === "dark" ? "light" : "dark";
  setStoredTheme(next);
  applyTheme(next);
}

function showMessage(message, type = "info") {
  const container = document.getElementById("flash");
  if (!container) return;

  container.textContent = message;
  container.className = `flash ${type}`;
  container.classList.remove("hidden");

  window.clearTimeout(showMessage.timer);
  showMessage.timer = window.setTimeout(() => {
    container.classList.add("hidden");
  }, 3500);
}

function showFieldError(form, message) {
  const box = form.querySelector(".form-error");
  if (!box) return;
  box.textContent = message;
  box.classList.remove("hidden");
}

function clearFieldError(form) {
  const box = form.querySelector(".form-error");
  if (!box) return;
  box.textContent = "";
  box.classList.add("hidden");
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}

function logout() {
  clearToken();
  window.location.href = "login.html";
}

async function api(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (response.status === 401) {
    clearToken();
    if (getPage() !== "login" && getPage() !== "register" && getPage() !== "home") {
      window.location.href = "login.html";
    }
    throw new Error(data?.message || "Session expired");
  }

  if (!response.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data;
}

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validatePhone(value) {
  return /^\+?[0-9]{10,15}$/.test(value);
}

function validatePassword(value) {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(value);
}

async function registerUser(event) {
  event.preventDefault();
  const form = event.currentTarget;
  clearFieldError(form);

  const payload = {
    fullName: form.fullName.value.trim(),
    username: form.username.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    password: form.password.value
  };

  if (!validateEmail(payload.email)) {
    showFieldError(form, "Enter a valid email address.");
    return;
  }

  if (!validatePhone(payload.phone)) {
    showFieldError(form, "Phone number must contain 10 to 15 digits.");
    return;
  }

  if (!validatePassword(payload.password)) {
    showFieldError(
      form,
      "Password must include uppercase, lowercase, number, and special character."
    );
    return;
  }

  try {
    const data = await api("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    setToken(data.token);
    showMessage("Account created successfully.", "success");
    window.location.href = "dashboard.html";
  } catch (error) {
    showFieldError(form, error.message);
  }
}

async function loginUser(event) {
  event.preventDefault();
  const form = event.currentTarget;
  clearFieldError(form);

  try {
    const data = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        identifier: form.identifier.value.trim(),
        password: form.password.value
      })
    });

    setToken(data.token);
    const profile = await loadProfile();
    window.location.href = profile.role === "admin" ? "admin.html" : "dashboard.html";
  } catch (error) {
    showFieldError(form, error.message);
  }
}

async function loadProfile() {
  const user = await api("/profile");
  state.user = user;

  const fullNameNodes = document.querySelectorAll("[data-user-full-name]");
  fullNameNodes.forEach((node) => {
    node.textContent = user.fullName;
  });

  const roleNodes = document.querySelectorAll("[data-user-role]");
  roleNodes.forEach((node) => {
    node.textContent = user.role === "admin" ? "Administrator" : "Member";
  });

  const adminLinks = document.querySelectorAll("[data-admin-link]");
  adminLinks.forEach((node) => {
    node.classList.toggle("hidden", user.role !== "admin");
  });

  return user;
}

function renderProjectOptions(select, includePlaceholder = true) {
  if (!select) return;

  const options = [];
  if (includePlaceholder) {
    options.push('<option value="">Choose project</option>');
  }

  options.push(
    ...state.projects.map(
      (project) =>
        `<option value="${project._id}">${project.name} - ${project.category}</option>`
    )
  );

  select.innerHTML = options.join("");
}

function renderProjectFilters() {
  renderProjectOptions(document.getElementById("taskProject"), true);
  renderProjectOptions(document.getElementById("editTaskProject"), true);

  const filterSelect = document.getElementById("filterProject");
  if (!filterSelect) return;

  filterSelect.innerHTML = [
    '<option value="">All projects</option>',
    ...state.projects.map(
      (project) => `<option value="${project._id}">${project.name}</option>`
    )
  ].join("");

  filterSelect.value = state.filters.project || "";
}

async function loadProjects() {
  state.projects = await api("/projects");
  renderProjectFilters();
  renderProjectCards();
}

function renderProjectCards() {
  const list = document.getElementById("projectList");
  if (!list) return;

  list.innerHTML = "";

  if (state.projects.length === 0) {
    list.innerHTML = '<p class="empty-state">Create your first project to start organizing tasks.</p>';
    return;
  }

  state.projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";
    card.innerHTML = `
      <div class="project-card__top">
        <span class="color-chip" style="background:${project.color}"></span>
        <span class="pill">${project.status}</span>
      </div>
      <h3>${project.name}</h3>
      <p>${project.description}</p>
      <div class="meta-row">
        <span>${project.category}</span>
        <button class="ghost-btn" data-project-delete="${project._id}">Delete</button>
      </div>
    `;
    list.appendChild(card);
  });
}

async function createProject(event) {
  event.preventDefault();
  const form = event.currentTarget;
  clearFieldError(form);

  try {
    await api("/projects", {
      method: "POST",
      body: JSON.stringify({
        name: form.name.value.trim(),
        description: form.description.value.trim(),
        color: form.color.value,
        category: form.category.value.trim(),
        status: form.status.value
      })
    });

    form.reset();
    form.color.value = "#2563eb";
    showMessage("Project created successfully.", "success");
    await loadProjects();
    await loadTasks();
  } catch (error) {
    showFieldError(form, error.message);
  }
}

async function deleteProject(projectId) {
  if (!window.confirm("Delete this project? You must remove its tasks first.")) {
    return;
  }

  try {
    await api(`/projects/${projectId}`, { method: "DELETE" });
    showMessage("Project deleted.", "success");
    if (state.filters.project === projectId) {
      state.filters.project = "";
      saveFilters();
    }
    await loadProjects();
    await loadTasks();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

function collectTaskPayload(form) {
  return {
    title: form.title.value.trim(),
    description: form.description.value.trim(),
    dueDate: form.dueDate.value,
    status: form.status.value,
    priority: form.priority.value,
    estimatedHours: Number(form.estimatedHours.value),
    project: form.project.value
  };
}

function validateTaskPayload(payload) {
  if (payload.title.length < 3) {
    return "Task title must be at least 3 characters.";
  }

  if (payload.description.length < 10) {
    return "Task description must be at least 10 characters.";
  }

  if (!payload.project) {
    return "Please choose a project.";
  }

  if (!payload.dueDate) {
    return "Please choose a due date.";
  }

  if (!Number.isInteger(payload.estimatedHours) || payload.estimatedHours < 1) {
    return "Estimated hours must be a positive whole number.";
  }

  return "";
}

async function createTask(event) {
  event.preventDefault();
  const form = event.currentTarget;
  clearFieldError(form);

  const payload = collectTaskPayload(form);
  const errorMessage = validateTaskPayload(payload);
  if (errorMessage) {
    showFieldError(form, errorMessage);
    return;
  }

  try {
    await api("/tasks", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    form.reset();
    form.status.value = "pending";
    form.priority.value = "medium";
    form.estimatedHours.value = "1";
    showMessage("Task added successfully.", "success");
    await loadTasks();
  } catch (error) {
    showFieldError(form, error.message);
  }
}

function taskQueryString() {
  const params = new URLSearchParams();
  params.set("page", state.filters.page);
  params.set("limit", state.filters.limit);

  if (state.filters.search) params.set("search", state.filters.search);
  if (state.filters.status) params.set("status", state.filters.status);
  if (state.filters.priority) params.set("priority", state.filters.priority);
  if (state.filters.project) params.set("project", state.filters.project);

  return params.toString();
}

async function loadTasks() {
  const data = await api(`/tasks?${taskQueryString()}`);
  state.tasks = data.items;
  state.pagination = {
    page: data.page,
    pages: data.pages,
    limit: data.limit,
    total: data.total
  };
  renderTasks();
  renderDashboardStats();
}

function renderDashboardStats() {
  const totalNode = document.getElementById("statTotal");
  const activeNode = document.getElementById("statActive");
  const doneNode = document.getElementById("statDone");

  if (!totalNode || !activeNode || !doneNode) return;

  totalNode.textContent = String(state.pagination.total);
  activeNode.textContent = String(
    state.tasks.filter((task) => task.status !== "done").length
  );
  doneNode.textContent = String(
    state.tasks.filter((task) => task.status === "done").length
  );
}

function renderTasks() {
  const list = document.getElementById("taskList");
  if (!list) return;

  list.innerHTML = "";

  if (state.tasks.length === 0) {
    list.innerHTML = '<p class="empty-state">No tasks match the current filters.</p>';
  } else {
    state.tasks.forEach((task) => {
      const item = document.createElement("article");
      item.className = "task-card";
      item.innerHTML = `
        <div class="task-card__header">
          <div>
            <h3>${task.title}</h3>
            <p>${task.description}</p>
          </div>
          <span class="pill ${task.priority}">${task.priority}</span>
        </div>
        <div class="meta-grid">
          <span>Status: <strong>${task.status}</strong></span>
          <span>Project: <strong>${task.project?.name || "Unknown"}</strong></span>
          <span>Due: <strong>${task.dueDate.slice(0, 10)}</strong></span>
          <span>Hours: <strong>${task.estimatedHours}</strong></span>
        </div>
        <div class="task-actions">
          <button class="ghost-btn" data-task-status="${task._id}">Next Status</button>
          <button class="ghost-btn" data-task-edit="${task._id}">Edit</button>
          <button class="danger-btn" data-task-delete="${task._id}">Delete</button>
        </div>
      `;
      list.appendChild(item);
    });
  }

  const pageInfo = document.getElementById("pageInfo");
  if (pageInfo) {
    pageInfo.textContent = `Page ${state.pagination.page} of ${state.pagination.pages}`;
  }
}

function nextStatus(current) {
  const steps = ["pending", "in_progress", "done"];
  return steps[(steps.indexOf(current) + 1) % steps.length];
}

async function advanceTaskStatus(taskId) {
  const task = state.tasks.find((item) => item._id === taskId);
  if (!task) return;

  try {
    await api(`/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify({
        title: task.title,
        description: task.description,
        dueDate: task.dueDate.slice(0, 10),
        status: nextStatus(task.status),
        priority: task.priority,
        estimatedHours: task.estimatedHours,
        project: task.project._id
      })
    });
    await loadTasks();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

function openEditModal(taskId) {
  const task = state.tasks.find((item) => item._id === taskId);
  if (!task) return;

  state.editTaskId = taskId;
  const form = document.getElementById("editTaskForm");
  form.title.value = task.title;
  form.description.value = task.description;
  form.dueDate.value = task.dueDate.slice(0, 10);
  form.status.value = task.status;
  form.priority.value = task.priority;
  form.estimatedHours.value = task.estimatedHours;
  form.project.value = task.project?._id || "";
  clearFieldError(form);
  document.getElementById("editModal").classList.remove("hidden");
}

function closeEditModal() {
  state.editTaskId = null;
  document.getElementById("editModal").classList.add("hidden");
}

async function saveTaskEdit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  clearFieldError(form);

  const payload = collectTaskPayload(form);
  const errorMessage = validateTaskPayload(payload);
  if (errorMessage) {
    showFieldError(form, errorMessage);
    return;
  }

  try {
    await api(`/tasks/${state.editTaskId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    closeEditModal();
    showMessage("Task updated.", "success");
    await loadTasks();
  } catch (error) {
    showFieldError(form, error.message);
  }
}

async function deleteTask(taskId) {
  if (!window.confirm("Delete this task?")) return;

  try {
    await api(`/tasks/${taskId}`, { method: "DELETE" });
    showMessage("Task deleted.", "success");
    await loadTasks();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

function bindDashboardFilters() {
  const searchInput = document.getElementById("filterSearch");
  const statusSelect = document.getElementById("filterStatus");
  const prioritySelect = document.getElementById("filterPriority");
  const projectSelect = document.getElementById("filterProject");
  const limitSelect = document.getElementById("filterLimit");

  if (!searchInput) return;

  searchInput.value = state.filters.search;
  statusSelect.value = state.filters.status;
  prioritySelect.value = state.filters.priority;
  projectSelect.value = state.filters.project;
  limitSelect.value = String(state.filters.limit);

  function updateFilters() {
    state.filters.search = searchInput.value.trim();
    state.filters.status = statusSelect.value;
    state.filters.priority = prioritySelect.value;
    state.filters.project = projectSelect.value;
    state.filters.limit = Number(limitSelect.value);
    state.filters.page = 1;
    saveFilters();
    loadTasks().catch((error) => showMessage(error.message, "error"));
  }

  searchInput.addEventListener("input", updateFilters);
  statusSelect.addEventListener("change", updateFilters);
  prioritySelect.addEventListener("change", updateFilters);
  projectSelect.addEventListener("change", updateFilters);
  limitSelect.addEventListener("change", updateFilters);

  document.getElementById("resetFilters").addEventListener("click", () => {
    state.filters = {
      search: "",
      status: "",
      priority: "",
      project: "",
      page: 1,
      limit: 6
    };
    saveFilters();
    searchInput.value = "";
    statusSelect.value = "";
    prioritySelect.value = "";
    projectSelect.value = "";
    limitSelect.value = "6";
    loadTasks().catch((error) => showMessage(error.message, "error"));
  });

  document.getElementById("prevPage").addEventListener("click", () => {
    if (state.pagination.page <= 1) return;
    state.filters.page -= 1;
    saveFilters();
    loadTasks().catch((error) => showMessage(error.message, "error"));
  });

  document.getElementById("nextPage").addEventListener("click", () => {
    if (state.pagination.page >= state.pagination.pages) return;
    state.filters.page += 1;
    saveFilters();
    loadTasks().catch((error) => showMessage(error.message, "error"));
  });
}

async function loadProfilePage() {
  const form = document.getElementById("profileForm");
  if (!form) return;

  const user = state.user || (await loadProfile());
  form.fullName.value = user.fullName;
  form.username.value = user.username;
  form.email.value = user.email;
  form.phone.value = user.phone;
  form.themePreference.value = getStoredTheme() || user.themePreference || "system";
}

async function updateProfile(event) {
  event.preventDefault();
  const form = event.currentTarget;
  clearFieldError(form);

  const payload = {
    fullName: form.fullName.value.trim(),
    username: form.username.value.trim(),
    phone: form.phone.value.trim(),
    themePreference: form.themePreference.value
  };

  if (!validatePhone(payload.phone)) {
    showFieldError(form, "Phone number format is invalid.");
    return;
  }

  try {
    const data = await api("/profile", {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    state.user = data.user;
    setStoredTheme(payload.themePreference);
    applyTheme(payload.themePreference);
    showMessage("Profile updated successfully.", "success");
    await loadProfilePage();
  } catch (error) {
    showFieldError(form, error.message);
  }
}

async function loadAdminOverview() {
  const data = await api("/admin/overview");
  const stats = document.getElementById("adminStats");
  const users = document.getElementById("recentUsers");
  const tasks = document.getElementById("recentTasks");

  stats.innerHTML = `
    <div class="stat-card"><span>Total users</span><strong>${data.stats.users}</strong></div>
    <div class="stat-card"><span>Total projects</span><strong>${data.stats.projects}</strong></div>
    <div class="stat-card"><span>Total tasks</span><strong>${data.stats.tasks}</strong></div>
  `;

  users.innerHTML = data.recentUsers
    .map(
      (user) => `
        <tr>
          <td>${user.fullName}</td>
          <td>${user.email}</td>
          <td>${user.role}</td>
          <td>${new Date(user.createdAt).toLocaleDateString()}</td>
        </tr>
      `
    )
    .join("");

  tasks.innerHTML = data.recentTasks
    .map(
      (task) => `
        <tr>
          <td>${task.title}</td>
          <td>${task.project?.name || "Unknown"}</td>
          <td>${task.owner?.fullName || "Unknown"}</td>
          <td>${task.status}</td>
        </tr>
      `
    )
    .join("");
}

function bindGlobalEvents() {
  document.querySelectorAll("[data-logout]").forEach((button) => {
    button.addEventListener("click", logout);
  });

  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  document.body.addEventListener("click", (event) => {
    const target = event.target;

    if (target.matches("[data-project-delete]")) {
      deleteProject(target.dataset.projectDelete);
    }

    if (target.matches("[data-task-status]")) {
      advanceTaskStatus(target.dataset.taskStatus);
    }

    if (target.matches("[data-task-edit]")) {
      openEditModal(target.dataset.taskEdit);
    }

    if (target.matches("[data-task-delete]")) {
      deleteTask(target.dataset.taskDelete);
    }

    if (target.matches("[data-close-modal]")) {
      closeEditModal();
    }
  });
}

async function initDashboard() {
  restoreFilters();
  await loadProfile();
  await loadProjects();
  bindDashboardFilters();
  await loadTasks();
}

async function initProfile() {
  await loadProfile();
  await loadProfilePage();
}

async function initAdmin() {
  const user = await loadProfile();
  if (user.role !== "admin") {
    window.location.href = "dashboard.html";
    return;
  }

  await loadAdminOverview();
}

document.addEventListener("DOMContentLoaded", async () => {
  applyTheme(getStoredTheme());
  bindGlobalEvents();

  const page = getPage();

  const registerForm = document.getElementById("registerForm");
  const loginForm = document.getElementById("loginForm");
  const projectForm = document.getElementById("projectForm");
  const taskForm = document.getElementById("taskForm");
  const editTaskForm = document.getElementById("editTaskForm");
  const profileForm = document.getElementById("profileForm");

  if (registerForm) registerForm.addEventListener("submit", registerUser);
  if (loginForm) loginForm.addEventListener("submit", loginUser);
  if (projectForm) projectForm.addEventListener("submit", createProject);
  if (taskForm) taskForm.addEventListener("submit", createTask);
  if (editTaskForm) editTaskForm.addEventListener("submit", saveTaskEdit);
  if (profileForm) profileForm.addEventListener("submit", updateProfile);

  try {
    if (page === "dashboard") {
      if (!requireAuth()) return;
      await initDashboard();
    }

    if (page === "profile") {
      if (!requireAuth()) return;
      await initProfile();
    }

    if (page === "admin") {
      if (!requireAuth()) return;
      await initAdmin();
    }
  } catch (error) {
    showMessage(error.message, "error");
  }
});
