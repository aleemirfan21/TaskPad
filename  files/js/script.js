// ===== State =====
let tasks = [];          // array of {id, text, priority, due, done}
let filter = "all";      // all | active | completed
let editingId = null;    // id of the task being edited, or null

// ===== Element references =====
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const dueInput = document.getElementById("dueInput");
const categoryInput = document.getElementById("categoryInput");
const categoryFilter = document.getElementById("categoryFilter");
const plannedDateInput = document.getElementById("plannedDateInput");
const plannedTimeInput = document.getElementById("plannedTimeInput");
const durationInput = document.getElementById("durationInput");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");
const errorEl = document.getElementById("error");
const searchInput = document.getElementById("searchInput");
const sortInput = document.getElementById("sortInput");
const taskList = document.getElementById("taskList");
const counter = document.getElementById("counter");
const percentEl = document.getElementById("percent");
const barFill = document.getElementById("barFill");
const barWrap = document.getElementById("barWrap");
const emptyMsg = document.getElementById("empty");
const clearBtn = document.getElementById("clearBtn");
const totalStat = document.getElementById("totalStat");
const completedStat = document.getElementById("completedStat");
const completionRate = document.getElementById("completionRate");
const upcomingStat = document.getElementById("upcomingStat");
const overdueStat = document.getElementById("overdueStat");
const scheduleConflictStat = document.getElementById("scheduleConflictStat");
const upcomingList = document.getElementById("upcomingList");
const upcomingEmpty = document.getElementById("upcomingEmpty");
const weeklyPlanner = document.getElementById("weeklyPlanner");
const weeklyDoneStat = document.getElementById("weeklyDoneStat");
const categoryAnalytics = document.getElementById("categoryAnalytics");

// ===== localStorage (Member 3) =====
function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem("taskpad-tasks"));
    tasks = Array.isArray(data) ? data : [];
  } catch (e) {
    tasks = [];
  }
}
function saveTasks() {
  try { localStorage.setItem("taskpad-tasks", JSON.stringify(tasks)); } catch (e) {}
}

// ===== Validation (Member 4) =====
function validate(text) {
  const clean = text.trim();
  if (clean === "") return "Enter a task name.";
  if (clean.length < 3) return "Task name must be at least 3 characters.";
  const duplicate = tasks.some(t => t.text.toLowerCase() === clean.toLowerCase() && t.id !== editingId);
  if (duplicate) return "This task already exists.";
  if (Boolean(plannedDateInput.value) !== Boolean(plannedTimeInput.value)) return "Choose both a study date and start time, or leave both blank.";
  const minutes = Number(durationInput.value);
  if (plannedTimeInput.value && (!Number.isFinite(minutes) || minutes < 15 || minutes > 360)) return "Session length must be between 15 and 360 minutes.";
  return "";
}

// ===== Add / edit / delete / complete (Member 2) =====
function createTaskId() {
  let candidate = Date.now();
  while (tasks.some(task => task.id === candidate)) candidate += 1;
  return candidate;
}
function saveTask() {
  const message = validate(taskInput.value);
  errorEl.textContent = message;
  if (message) { taskInput.focus(); return; }

  if (editingId === null) {
    tasks.push({
      id: createTaskId(),
      text: taskInput.value.trim(),
      priority: priorityInput.value,
      due: dueInput.value,
      category: categoryInput.value,
      plannedDate: plannedDateInput.value,
      plannedTime: plannedTimeInput.value,
      duration: Number(durationInput.value) || 60,
      done: false
    });
  } else {
    const t = tasks.find(t => t.id === editingId);
    t.text = taskInput.value.trim();
    t.priority = priorityInput.value;
    t.due = dueInput.value;
    t.category = categoryInput.value;
    t.plannedDate = plannedDateInput.value;
    t.plannedTime = plannedTimeInput.value;
    t.duration = Number(durationInput.value) || 60;
  }
  resetForm();
  saveTasks();
  render();
}

function startEdit(id) {
  const t = tasks.find(t => t.id === id);
  editingId = id;
  taskInput.value = t.text;
  priorityInput.value = t.priority;
  dueInput.value = t.due;
  categoryInput.value = t.category || "Study";
  plannedDateInput.value = t.plannedDate || "";
  plannedTimeInput.value = t.plannedTime || "";
  durationInput.value = t.duration || 60;
  formTitle.textContent = "Edit task";
  saveBtn.textContent = "Save changes";
  cancelBtn.hidden = false;
  errorEl.textContent = "";
  taskInput.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  editingId = null;
  taskInput.value = "";
  priorityInput.value = "Medium";
  dueInput.value = "";
  categoryInput.value = "Study";
  plannedDateInput.value = "";
  plannedTimeInput.value = "";
  durationInput.value = 60;
  formTitle.textContent = "Add a task";
  saveBtn.textContent = "Add task";
  cancelBtn.hidden = true;
  errorEl.textContent = "";
}

function toggleDone(id) {
  const t = tasks.find(t => t.id === id);
  t.done = !t.done;
  t.completedAt = t.done ? todayString() : "";
  saveTasks();
  render();
}

function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  tasks = tasks.filter(t => t.id !== id);
  if (editingId === id) resetForm();
  saveTasks();
  render();
}

function clearCompleted() {
  const count = tasks.filter(t => t.done).length;
  if (count === 0) return;
  if (!confirm("Remove " + count + " completed task(s)?")) return;
  tasks = tasks.filter(t => !t.done);
  saveTasks();
  render();
}

// ===== Filter, search and sort (Member 3) =====
const priorityRank = { High: 0, Medium: 1, Low: 2 };

function getVisibleTasks() {
  const query = searchInput.value.trim().toLowerCase();
  const list = tasks.filter(t => {
    const matchesFilter =
      filter === "all" ||
      (filter === "active" && !t.done) ||
      (filter === "completed" && t.done);
    const matchesCategory = categoryFilter.value === "all" || (t.category || "Study") === categoryFilter.value;
    return matchesFilter && matchesCategory && t.text.toLowerCase().includes(query);
  });

  const sort = sortInput.value;
  list.sort((a, b) => {
    if (sort === "oldest") return a.id - b.id;
    if (sort === "priority") return priorityRank[a.priority] - priorityRank[b.priority] || b.id - a.id;
    if (sort === "due") {
      if (!a.due && !b.due) return b.id - a.id;
      if (!a.due) return 1;          // tasks without a date go last
      if (!b.due) return -1;
      return a.due.localeCompare(b.due);
    }
    return b.id - a.id;              // newest first
  });
  return list;
}

// ===== Render =====
function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;   // local date, not UTC
}

function startOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}
function dateKey(date) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
function renderDashboard() {
  const today = todayString();
  const end = new Date(); end.setDate(end.getDate() + 7);
  const endKey = dateKey(end);
  const done = tasks.filter(t => t.done).length;
  const overdue = tasks.filter(t => !t.done && t.due && t.due < today).length;
  const upcoming = tasks.filter(t => !t.done && t.due && t.due >= today && t.due <= endKey).sort((a,b) => a.due.localeCompare(b.due));
  totalStat.textContent = tasks.length;
  completedStat.textContent = done;
  completionRate.textContent = (tasks.length ? Math.round(done / tasks.length * 100) : 0) + "% completion";
  upcomingStat.textContent = upcoming.length;
  overdueStat.textContent = overdue;
  upcomingList.innerHTML = "";
  upcoming.slice(0, 5).forEach(t => {
    const li = document.createElement("li");
    const name = document.createElement("span"); name.textContent = t.text;
    const date = document.createElement("small"); date.textContent = formatDate(t.due);
    li.append(name, date); upcomingList.appendChild(li);
  });
  upcomingEmpty.hidden = upcoming.length > 0;
  const monday = startOfWeek(new Date());
  weeklyPlanner.innerHTML = "";
  const weekStartKey = dateKey(monday);
  const weekEnd = new Date(monday); weekEnd.setDate(monday.getDate() + 6);
  const weekEndKey = dateKey(weekEnd);
  const completedThisWeek = tasks.filter(t => t.done && t.completedAt && t.completedAt >= weekStartKey && t.completedAt <= weekEndKey).length;
  let scheduleConflicts = 0;
  for (let i = 0; i < 7; i++) {
    const day = new Date(monday); day.setDate(monday.getDate() + i);
    const key = dateKey(day);
    const sessions = tasks.filter(t => !t.done && t.plannedDate === key && t.plannedTime).sort((a,b) => a.plannedTime.localeCompare(b.plannedTime));
    const cell = document.createElement("div"); cell.className = "week-day" + (key === today ? " is-today" : "");
    const label = document.createElement("strong"); label.textContent = day.toLocaleDateString(undefined,{weekday:"short", day:"numeric"});
    const count = document.createElement("span"); count.textContent = sessions.length + (sessions.length === 1 ? " session" : " sessions");
    const agenda = document.createElement("div"); agenda.className = "day-agenda";
    const checked = [];
    sessions.forEach(session => {
      const startMinutes = Number(session.plannedTime.slice(0,2)) * 60 + Number(session.plannedTime.slice(3,5));
      const duration = Number(session.duration) || 60;
      const overlaps = checked.some(other => startMinutes < other.end && startMinutes + duration > other.start);
      if (overlaps) scheduleConflicts++;
      const event = document.createElement("div"); event.className = "week-event" + (overlaps ? " overlap" : "");
      const time = document.createElement("small"); time.textContent = session.plannedTime + " · " + duration + " min";
      const title = document.createElement("span"); title.textContent = session.text;
      event.append(time,title);
      if (overlaps) { const warning = document.createElement("em"); warning.textContent = "Overlaps"; event.appendChild(warning); }
      agenda.appendChild(event);
      checked.push({start:startMinutes, end:startMinutes + duration});
    });
    if (!sessions.length) { const emptyDay = document.createElement("small"); emptyDay.className = "day-empty"; emptyDay.textContent = "No sessions"; agenda.appendChild(emptyDay); }
    cell.append(label,count,agenda); weeklyPlanner.appendChild(cell);
  }
  scheduleConflictStat.textContent = scheduleConflicts;
  weeklyDoneStat.textContent = completedThisWeek;
  const categories = ["Study", "Assignment", "Exam", "Personal", "Other"];
  categoryAnalytics.innerHTML = "";
  categories.forEach(category => {
    const count = tasks.filter(t => (t.category || "Study") === category).length;
    const row = document.createElement("div"); row.className = "category-row";
    const label = document.createElement("span"); label.textContent = category;
    const track = document.createElement("div"); track.className = "category-track";
    const fill = document.createElement("div"); fill.className = "category-fill"; fill.style.width = (tasks.length ? count / tasks.length * 100 : 0) + "%";
    track.appendChild(fill);
    const value = document.createElement("strong"); value.textContent = count;
    row.append(label,track,value); categoryAnalytics.appendChild(row);
  });
}

function render() {
  taskList.innerHTML = "";
  renderDashboard();
  const visible = getVisibleTasks();
  const today = todayString();

  visible.forEach(t => {
    const li = document.createElement("li");
    const overdue = t.due && t.due < today && !t.done;
    li.className = "task " + t.priority + (t.done ? " done" : "") + (overdue ? " overdue" : "");

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = t.done;
    check.setAttribute("aria-label", "Mark complete: " + t.text);
    check.addEventListener("change", () => toggleDone(t.id));

    const info = document.createElement("div");
    info.className = "info";
    const title = document.createElement("div");
    title.className = "title";
    title.textContent = t.text;            // textContent prevents HTML injection
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = (t.category || "Study") + " · " + t.priority + " priority";
    if (t.due) {
      const due = document.createElement("span");
      due.className = "due";
      due.textContent = " | Deadline " + formatDate(t.due) + (overdue ? " (overdue)" : "");
      meta.appendChild(due);
    }
    if (t.plannedDate && t.plannedTime) {
      const planned = document.createElement("span");
      planned.textContent = " | Planned " + formatDate(t.plannedDate) + " at " + t.plannedTime + " (" + (t.duration || 60) + " min)";
      meta.appendChild(planned);
    }
    info.append(title, meta);

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "ghost";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEdit(t.id));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "del";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteTask(t.id));

    li.append(check, info, editBtn, delBtn);
    taskList.appendChild(li);
  });

  // Progress bar
  const done = tasks.filter(t => t.done).length;
  const percent = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100);
  counter.textContent = done + " of " + tasks.length + " tasks done";
  percentEl.textContent = percent + "%";
  barFill.style.width = percent + "%";
  barWrap.setAttribute("aria-valuenow", percent);

  // Empty state message depends on why the list is empty
  if (visible.length === 0) {
    emptyMsg.hidden = false;
    if (tasks.length === 0) emptyMsg.textContent = "No tasks yet. Add your first task above.";
    else emptyMsg.textContent = "No tasks match your search or filter.";
  } else {
    emptyMsg.hidden = true;
  }
}

// ===== Events =====
saveBtn.addEventListener("click", saveTask);
cancelBtn.addEventListener("click", resetForm);
clearBtn.addEventListener("click", clearCompleted);
searchInput.addEventListener("input", render);
categoryFilter.addEventListener("change", render);
sortInput.addEventListener("change", render);
taskInput.addEventListener("keydown", e => { if (e.key === "Enter") saveTask(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && editingId !== null) resetForm(); });

document.querySelectorAll(".filter").forEach(btn => {
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    render();
  });
});

// ===== Start =====
loadTasks();
tasks = tasks.map(t => ({ ...t, category: t.category || "Study" }));
document.getElementById("todayLabel").textContent = new Date().toLocaleDateString(undefined, { weekday:"long", month:"short", day:"numeric" });
render();
