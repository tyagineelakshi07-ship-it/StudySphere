import { useCallback } from "react";
import { StudyContext } from "./contexts.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { makeId } from "../utils/ids.js";
import { DEFAULT_SETTINGS } from "../utils/config.js";

// The keys below are the names used to save data in the browser.
// (They match the keys the old pages used, so saved data is not lost.)
const TASKS_KEY = "studysphere.todos.v1";
const NOTES_KEY = "studysphere_notes";
const QUIZ_KEY = "studysphere.quizAttempts.v1";
const SESSIONS_KEY = "studysphere.focusSessions.v1";
const SETTINGS_KEY = "studysphere.settings.v1";
const USER_KEY = "studyLoggedIn";

// StudyProvider keeps ALL shared study data in one place.
// Pages read it with useStudy() instead of each page saving its own copy.
function StudyProvider({ children }) {
  const [user, setUser] = useLocalStorage(USER_KEY, null);
  const [settings, setSettings] = useLocalStorage(SETTINGS_KEY, DEFAULT_SETTINGS);
  const [tasks, setTasks] = useLocalStorage(TASKS_KEY, []);
  const [notes, setNotes] = useLocalStorage(NOTES_KEY, []);
  const [quizAttempts, setQuizAttempts] = useLocalStorage(QUIZ_KEY, []);
  const [focusSessions, setFocusSessions] = useLocalStorage(SESSIONS_KEY, []);

  // ---------- Settings ----------
  function updateSettings(changes) {
    setSettings((old) => ({ ...old, ...changes }));
  }

  // ---------- Tasks ----------
  function addTask(text, category) {
    const newTask = {
      id: makeId(),
      text,
      category: category || "",
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks((old) => [newTask, ...old]);
  }

  function toggleTask(id) {
    setTasks((old) =>
      old.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              completedAt: task.completed ? null : new Date().toISOString(),
            }
          : task
      )
    );
  }

  // "changes" is an object such as { text: "New text", category: "Study" }
  function editTask(id, changes) {
    setTasks((old) => old.map((task) => (task.id === id ? { ...task, ...changes } : task)));
  }

  function deleteTask(id) {
    setTasks((old) => old.filter((task) => task.id !== id));
  }

  function clearCompletedTasks() {
    setTasks((old) => old.filter((task) => !task.completed));
  }

  function clearAllTasks() {
    setTasks([]);
  }

  // ---------- Notes ----------
  function addNote({ title, subject, content }) {
    const now = new Date().toISOString();
    const newNote = {
      id: makeId(),
      title,
      subject,
      content,
      date: now.slice(0, 10),
      updatedAt: now,
      favorite: false,
    };
    setNotes((old) => [newNote, ...old]);
  }

  function updateNote(id, changes) {
    const updatedAt = new Date().toISOString();
    setNotes((old) => old.map((note) => (note.id === id ? { ...note, ...changes, updatedAt } : note)));
  }

  function toggleFavoriteNote(id) {
    // Favorite does not change "updatedAt", so we do not use updateNote here
    setNotes((old) => old.map((note) => (note.id === id ? { ...note, favorite: !note.favorite } : note)));
  }

  function deleteNote(id) {
    setNotes((old) => old.filter((note) => note.id !== id));
  }

  // ---------- Quiz results ----------
  function addQuizAttempt({ topic, difficulty, total, correct }) {
    const attempt = {
      id: makeId(),
      topic,
      difficulty,
      total,
      correct,
      percentage: Math.round((correct / total) * 100),
      completedAt: new Date().toISOString(),
    };
    setQuizAttempts((old) => [attempt, ...old]);
  }

  // ---------- Pomodoro sessions ----------
  // useCallback keeps the same function between renders. The timer needs this
  // because it uses the function inside useEffect (see TimerProvider).
  const addFocusSession = useCallback(
    (minutes) => {
      const session = { id: makeId(), minutes, date: new Date().toISOString() };
      setFocusSessions((old) => [session, ...old]);
    },
    [setFocusSessions]
  );

  // ---------- Reset ----------
  function resetAllData() {
    setTasks([]);
    setNotes([]);
    setQuizAttempts([]);
    setFocusSessions([]);
    setSettings(DEFAULT_SETTINGS);
  }

  const value = {
    user,
    setUser,
    settings,
    updateSettings,

    tasks,
    addTask,
    toggleTask,
    editTask,
    deleteTask,
    clearCompletedTasks,
    clearAllTasks,

    notes,
    addNote,
    updateNote,
    toggleFavoriteNote,
    deleteNote,

    quizAttempts,
    addQuizAttempt,

    focusSessions,
    addFocusSession,

    resetAllData,
  };

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export default StudyProvider;
