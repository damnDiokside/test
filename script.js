"use strict";

const STORAGE_KEY = "daily-plan-task-list-v1";

const form = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskError = document.querySelector("#task-error");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const taskTemplate = document.querySelector("#task-template");
const progressBar = document.querySelector("#task-progress");
const progressPercent = document.querySelector("#progress-percent");
const progressSummary = document.querySelector("#progress-summary");
const storageStatus = document.querySelector("#storage-status");

const tasks = loadTasks();

for (const task of tasks) {
  renderTask(task);
}
updateSummary();

function showStorageError(message) {
  storageStatus.textContent = message;
  storageStatus.classList.add("has-error");
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      return [];
    }

    const items = JSON.parse(saved);
    const valid = Array.isArray(items) && items.every((task) =>
      task && typeof task.text === "string" && typeof task.completed === "boolean"
    );

    if (valid) {
      return items;
    }
  } catch {
    showStorageError("Не удалось загрузить задачи");
    return [];
  }

  showStorageError("Не удалось загрузить задачи");
  return [];
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    storageStatus.textContent = "Хранится на устройстве";
    storageStatus.classList.remove("has-error");
  } catch {
    showStorageError("Не удалось сохранить задачи");
  }
}

function updateSummary() {
  const completed = tasks.filter((task) => task.completed).length;
  const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;

  emptyState.hidden = tasks.length > 0;
  progressBar.value = percent;
  progressPercent.textContent = `${percent}%`;
  progressSummary.textContent = `Выполнено ${completed} из ${tasks.length}`;
}

function renderTask(task) {
  const row = taskTemplate.content.firstElementChild.cloneNode(true);
  const checkbox = row.querySelector(".task-checkbox");
  const deleteButton = row.querySelector(".delete-button");

  row.querySelector(".task-text").textContent = task.text;
  checkbox.checked = task.completed;
  deleteButton.setAttribute("aria-label", `Удалить задачу «${task.text}»`);

  // Каждый обработчик работает с объектом своей задачи, даже при одинаковом тексте.
  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;
    saveTasks();
    updateSummary();
  });

  deleteButton.addEventListener("click", () => {
    const nearbyRow = row.nextElementSibling || row.previousElementSibling;
    tasks.splice(tasks.indexOf(task), 1);
    row.remove();
    saveTasks();
    updateSummary();

    const nextFocus = nearbyRow?.querySelector(".delete-button") || taskInput;
    nextFocus.focus();
  });

  taskList.append(row);
}

function clearInputError() {
  taskInput.removeAttribute("aria-invalid");
  taskError.textContent = "";
}

// Форма отправляется и по кнопке, и по Enter в поле ввода.
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (!text) {
    taskError.textContent = "Введите текст задачи.";
    taskInput.setAttribute("aria-invalid", "true");
    taskInput.focus();
    return;
  }

  const task = { text, completed: false };
  tasks.push(task);
  renderTask(task);
  saveTasks();
  updateSummary();

  taskInput.value = "";
  clearInputError();
  taskInput.focus();
});

taskInput.addEventListener("input", clearInputError);
