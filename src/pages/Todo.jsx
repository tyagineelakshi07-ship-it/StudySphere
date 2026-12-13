import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Pencil, Trash2, Check, X, ListTodo, CheckCircle2, Search } from "lucide-react";
import Doodle from "../Components/Doodle.jsx";
import PageHeader from "../Components/PageHeader.jsx";
import { useStudy } from "../hooks/useStudy.js";
import { validateTask } from "../utils/validators.js";
import "./Todo.css";

const CATEGORIES = [
  { label: "Study", color: "#34d399" },
  { label: "Practice", color: "#3b82f6" },
  { label: "Assignment", color: "#f59e0b" },
  { label: "Review", color: "#ec4899" },
  { label: "Work", color: "#f0973a" },
];

const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" },
];

// Messages shown when the list is empty
const EMPTY_TEXT = {
  all: { title: "No tasks yet.", text: "Add your first task to get started!" },
  active: { title: "No active tasks.", text: "Everything is done, or you haven't added a task yet." },
  completed: { title: "No completed tasks.", text: "Tasks you finish will show up here." },
  search: { title: "No matching tasks.", text: "Try a different search word." },
};

function getCategoryColor(label) {
  const found = CATEGORIES.find((category) => category.label === label);
  return found ? found.color : undefined;
}

// ---------- One row in the task list ----------
// Props come from the parent (Todo): the task and three functions.
function TaskRow({ task, onToggle, onSave, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(task.text);
  const [category, setCategory] = useState(task.category);
  const [error, setError] = useState("");

  // useRef gives direct access to the input so we can focus it
  const inputRef = useRef(null);

  useEffect(() => {
    if (isEditing) inputRef.current.focus();
  }, [isEditing]);

  function startEditing() {
    setText(task.text);
    setCategory(task.category);
    setError("");
    setIsEditing(true);
  }

  function saveChanges() {
    const errors = validateTask(text);
    if (errors.text) {
      setError(errors.text);
      return;
    }
    onSave(task.id, { text: text.trim(), category });
    setIsEditing(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") saveChanges();
    if (event.key === "Escape") setIsEditing(false);
  }

  const color = getCategoryColor(task.category);

  return (
    <li
      className={`todo-item ${task.completed ? "done" : ""}`}
      style={color ? { borderLeftColor: color } : undefined}
    >
      <button
        type="button"
        className={`todo-check ${task.completed ? "is-checked" : ""}`}
        role="checkbox"
        aria-checked={task.completed}
        onClick={() => onToggle(task.id)}
        aria-label={`Mark "${task.text}" as ${task.completed ? "incomplete" : "completed"}`}
        title={task.completed ? "Mark as active" : "Mark as completed"}
      >
        {task.completed && <Check size={15} strokeWidth={3} aria-hidden="true" />}
      </button>

      {isEditing ? (
        <div className="todo-edit">
          <div className="todo-edit-row">
            <input
              ref={inputRef}
              className={`todo-input ${error ? "is-invalid" : ""}`}
              value={text}
              maxLength={120}
              onChange={(event) => {
                setText(event.target.value);
                setError("");
              }}
              onKeyDown={handleKeyDown}
              aria-label="Edit task text"
              aria-invalid={error ? "true" : "false"}
            />
            <select
              className="select-input todo-select"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Task category"
            >
              <option value="">No category</option>
              {CATEGORIES.map((item) => (
                <option key={item.label}>{item.label}</option>
              ))}
            </select>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>
      ) : (
        <div className="todo-body">
          <span className="todo-text">{task.text}</span>
          {task.category && (
            <span className="todo-tag" style={{ color, borderColor: color }}>
              {task.category}
            </span>
          )}
        </div>
      )}

      <div className="todo-actions">
        {isEditing ? (
          <>
            <button type="button" className="icon-btn" onClick={saveChanges} aria-label="Save changes" title="Save">
              <Check size={15} />
            </button>
            <button type="button" className="icon-btn" onClick={() => setIsEditing(false)} aria-label="Cancel editing" title="Cancel">
              <X size={15} />
            </button>
          </>
        ) : (
          <>
            <button type="button" className="icon-btn" onClick={startEditing} aria-label={`Edit "${task.text}"`} title="Edit">
              <Pencil size={15} />
            </button>
            <button type="button" className="icon-btn danger" onClick={() => onDelete(task.id)} aria-label={`Delete "${task.text}"`} title="Delete">
              <Trash2 size={15} />
            </button>
          </>
        )}
      </div>
    </li>
  );
}

// ---------- The Todo page ----------
function Todo() {
  const { tasks, addTask, toggleTask, editTask, deleteTask, clearCompletedTasks, clearAllTasks } = useStudy();

  // Form state (controlled inputs)
  const [text, setText] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");

  // List controls
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [notice, setNotice] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  // Hide the "Task added." message after 2.5 seconds
  useEffect(() => {
    if (!notice) return;
    const timerId = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(timerId);
  }, [notice]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const activeCount = tasks.length - completedCount;

  // useMemo: filter + search + sort only run again when one of these values changes
  const visibleTasks = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    const result = tasks.filter((task) => {
      if (filter === "active" && task.completed) return false;
      if (filter === "completed" && !task.completed) return false;
      return task.text.toLowerCase().includes(searchText);
    });

    // [...result] makes a copy, because sort() changes the array it is called on
    return [...result].sort((a, b) => {
      if (sortBy === "az") return a.text.localeCompare(b.text);
      if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [tasks, filter, search, sortBy]);

  function handleSubmit(event) {
    event.preventDefault();
    const errors = validateTask(text);
    if (errors.text) {
      setError(errors.text);
      return;
    }
    addTask(text.trim(), category);
    setText("");
    setError("");
    setNotice("Task added.");
  }

  function handleDelete(id) {
    deleteTask(id);
    setNotice("Task deleted.");
  }

  // Choose which empty-state message to show
  let emptyKey = filter;
  if (search.trim() && tasks.length > 0) emptyKey = "search";
  const empty = EMPTY_TEXT[emptyKey];

  return (
    <section className="page-content todo-page">
      <Doodle type="notebook" size={50} style={{ top: -18, left: 420 }} />
      <Doodle type="stars" size={22} style={{ top: -20, left: 530 }} />
      <Doodle type="coffee" size={46} className="blue" style={{ top: -14, left: 610 }} />
      <Doodle type="openBook" size={110} style={{ bottom: 0, right: 30 }} className="faint" />

      <div className="page-content-inner">
        <PageHeader icon={ListTodo} title="My Tasks" subtitle="Add what you need to do and tick it off as you go." />

        {/* Add task form */}
        <form className="glass-card todo-add" onSubmit={handleSubmit} noValidate>
          <div className="todo-add-row">
            <div className="todo-add-field">
              <label htmlFor="new-task" className="sr-only">
                New task
              </label>
              <input
                id="new-task"
                className={`todo-input ${error ? "is-invalid" : ""}`}
                placeholder="What do you need to do?"
                value={text}
                maxLength={120}
                onChange={(event) => {
                  setText(event.target.value);
                  if (error) setError("");
                }}
                aria-invalid={error ? "true" : "false"}
                aria-describedby={error ? "new-task-error" : undefined}
              />
            </div>

            <label htmlFor="new-task-category" className="sr-only">
              Category
            </label>
            <select
              id="new-task-category"
              className="select-input todo-select"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">No category</option>
              {CATEGORIES.map((item) => (
                <option key={item.label}>{item.label}</option>
              ))}
            </select>

            <button type="submit" className="add-task-btn">
              <Plus size={16} /> Add Task
            </button>
          </div>
          {error && (
            <p id="new-task-error" className="form-error" role="alert">
              {error}
            </p>
          )}
        </form>

        <div aria-live="polite" className="todo-notices">
          {notice && <div className="status-banner success">{notice}</div>}
        </div>

        {/* Task list */}
        <div className="glass-card todo-panel">
          <div className="todo-toolbar">
            <div className="view-toggle" role="group" aria-label="Filter tasks">
              {FILTERS.map((item) => (
                <button
                  type="button"
                  key={item.key}
                  className={filter === item.key ? "active" : ""}
                  aria-pressed={filter === item.key}
                  onClick={() => setFilter(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="todo-counts">
              {tasks.length} total · {activeCount} active · {completedCount} completed
            </p>
          </div>

          {/* Search + sort */}
          <div className="todo-search-row">
            <div className="todo-search">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                className="todo-input"
                placeholder="Search tasks..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search tasks"
              />
            </div>
            <select
              className="select-input todo-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort tasks"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="az">A to Z</option>
            </select>
          </div>

          {visibleTasks.length === 0 ? (
            <div className="todo-empty">
              <CheckCircle2 size={32} aria-hidden="true" />
              <h3>{empty.title}</h3>
              <p>{empty.text}</p>
            </div>
          ) : (
            <ul className="todo-list">
              {visibleTasks.map((task) => (
                <TaskRow key={task.id} task={task} onToggle={toggleTask} onSave={editTask} onDelete={handleDelete} />
              ))}
            </ul>
          )}

          {tasks.length > 0 && (
            <div className="todo-footer">
              {confirmClear ? (
                <div className="todo-confirm" role="alertdialog" aria-label="Confirm clear all tasks">
                  <span>Delete all {tasks.length} tasks? This can&apos;t be undone.</span>
                  <button
                    type="button"
                    className="todo-danger"
                    onClick={() => {
                      clearAllTasks();
                      setConfirmClear(false);
                      setNotice("All tasks cleared.");
                    }}
                  >
                    Yes, delete all
                  </button>
                  <button type="button" className="todo-ghost" onClick={() => setConfirmClear(false)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  {completedCount > 0 && (
                    <button
                      type="button"
                      className="todo-ghost"
                      onClick={() => {
                        clearCompletedTasks();
                        setNotice("Completed tasks cleared.");
                      }}
                    >
                      Clear completed
                    </button>
                  )}
                  <button type="button" className="todo-danger" onClick={() => setConfirmClear(true)}>
                    Clear all
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Todo;
