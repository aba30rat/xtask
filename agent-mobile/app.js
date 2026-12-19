const storageKey = "agent-mobile.tasks.v1";
const form = document.querySelector("#task-form");
const descriptionInput = document.querySelector("#task-description");
const charCount = document.querySelector("#char-count");
const taskList = document.querySelector("#task-list");
const taskCount = document.querySelector("#task-count");
const emptyState = document.querySelector("#empty-state");
const formMessage = document.querySelector("#form-message");
const clearCompletedButton = document.querySelector("#clear-completed");

const persianNumbers = new Intl.NumberFormat("fa-IR");
const statusLabels = {
  queued: "در صف",
  done: "انجام‌شده",
};

function readTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved)
      ? saved.filter(
          (task) =>
            task &&
            typeof task.id === "string" &&
            typeof task.description === "string" &&
            ["queued", "done"].includes(task.status) &&
            typeof task.createdAt === "string",
        )
      : [];
  } catch {
    formMessage.textContent = "خواندن درخواست‌های ذخیره‌شده ممکن نشد.";
    return [];
  }
}

let tasks = readTasks();

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    return true;
  } catch {
    formMessage.textContent = "ذخیره‌سازی روی این دستگاه ممکن نشد.";
    return false;
  }
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "زمان نامشخص";
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function renderTasks() {
  taskList.replaceChildren();
  emptyState.hidden = tasks.length > 0;
  taskCount.textContent = persianNumbers.format(tasks.length);

  for (const task of tasks) {
    const card = document.createElement("article");
    card.className = "task-card";

    const topLine = document.createElement("div");
    topLine.className = "task-topline";

    const description = document.createElement("p");
    description.className = "task-description";
    description.textContent = task.description;

    const status = document.createElement("span");
    status.className = `status status-${task.status}`;
    status.textContent = statusLabels[task.status];

    topLine.append(description, status);

    const meta = document.createElement("p");
    meta.className = "task-meta";
    meta.textContent = `ثبت‌شده در ${formatDate(task.createdAt)}`;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    if (task.status === "queued") {
      const doneButton = document.createElement("button");
      doneButton.type = "button";
      doneButton.textContent = "علامت‌گذاری به‌عنوان انجام‌شده";
      doneButton.addEventListener("click", () => updateTask(task.id, "done"));
      actions.append(doneButton);
    }

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "حذف";
    deleteButton.addEventListener("click", () => deleteTask(task.id));
    actions.append(deleteButton);

    card.append(topLine, meta, actions);
    taskList.append(card);
  }
}

function updateTask(id, status) {
  tasks = tasks.map((task) => (task.id === id ? { ...task, status } : task));
  if (saveTasks()) renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  if (saveTasks()) renderTasks();
}

descriptionInput.addEventListener("input", () => {
  charCount.textContent = `${persianNumbers.format(descriptionInput.value.length)} / ۵۰۰`;
  formMessage.textContent = "";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const description = descriptionInput.value.trim();

  if (!description) {
    formMessage.textContent = "لطفاً شرح کار را وارد کنید.";
    descriptionInput.focus();
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID(),
    description,
    status: "queued",
    createdAt: new Date().toISOString(),
  });

  if (!saveTasks()) {
    tasks.shift();
    return;
  }

  form.reset();
  charCount.textContent = "۰ / ۵۰۰";
  formMessage.textContent = "درخواست در این دستگاه ثبت شد.";
  renderTasks();
});

clearCompletedButton.addEventListener("click", () => {
  const previousTasks = tasks;
  tasks = tasks.filter((task) => task.status !== "done");
  if (!saveTasks()) tasks = previousTasks;
  renderTasks();
});

renderTasks();
