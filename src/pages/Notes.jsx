import { useEffect, useMemo, useRef, useState } from "react";
import FormField from "../Components/FormField.jsx";
import { useStudy } from "../hooks/useStudy.js";
import { validateNote } from "../utils/validators.js";
import { formatDate } from "../utils/dateHelpers.js";
import "./Notes.css";

const subjectIcons = {
  dbms: "▤",
  java: "◉",
  react: "❀",
  "operating systems": "▣",
  mathematics: "π",
  maths: "π",
  sql: "▤",
};

function Notes() {
  // Notes are stored in the shared Context (so Home and Performance can use them)
  const { notes, addNote, updateNote, toggleFavoriteNote, deleteNote } = useStudy();

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [showForm, setShowForm] = useState(false);
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Controlled form fields
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState({});

  const titleInputRef = useRef(null);

  // We only store the id of the open note. The note itself is looked up from
  // "notes", so it is always up to date (no duplicate state).
  const selectedNote = notes.find((note) => note.id === selectedNoteId) || null;

  // When the form opens, put the cursor in the title box
  useEffect(() => {
    if (showForm) titleInputRef.current.focus();
  }, [showForm]);

  // Search + favorites filter + sorting. useMemo avoids repeating this work
  // when something unrelated (like the form text) changes.
  const filteredNotes = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    const result = notes.filter((note) => {
      if (activeFilter === "Favorites" && !note.favorite) return false;
      return (
        note.title.toLowerCase().includes(searchText) ||
        note.subject.toLowerCase().includes(searchText) ||
        note.content.toLowerCase().includes(searchText)
      );
    });

    return [...result].sort((a, b) => {
      const timeA = new Date(a.updatedAt || a.date).getTime();
      const timeB = new Date(b.updatedAt || b.date).getTime();
      return sortOrder === "oldest" ? timeA - timeB : timeB - timeA;
    });
  }, [notes, search, activeFilter, sortOrder]);

  function resetForm() {
    setTitle("");
    setSubject("");
    setContent("");
    setErrors({});
    setEditingNoteId(null);
  }

  function openCreateForm() {
    resetForm();
    setShowForm(true);
    setSelectedNoteId(null);
  }

  function closeForm() {
    resetForm();
    setShowForm(false);
  }

  function handleEditNote(note) {
    setEditingNoteId(note.id);
    setTitle(note.title);
    setSubject(note.subject);
    setContent(note.content);
    setErrors({});
    setSelectedNoteId(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSaveNote(event) {
    event.preventDefault();

    const foundErrors = validateNote({ title, subject, content });
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return; // stop if there are errors

    const cleanNote = { title: title.trim(), subject: subject.trim(), content: content.trim() };

    if (editingNoteId !== null) {
      updateNote(editingNoteId, cleanNote);
    } else {
      addNote(cleanNote);
    }

    closeForm();
    setActiveFilter("All");
    setSearch("");
  }

  function handleDeleteNote(id) {
    deleteNote(id);
    setSelectedNoteId(null);
    setConfirmingDelete(false);
    if (editingNoteId === id) closeForm();
  }

  function closeModal() {
    setSelectedNoteId(null);
    setConfirmingDelete(false);
  }

  const getSubjectClass = (value) =>
    (value || "other").toLowerCase().trim().replace(/\s+/g, "-");

  const getSubjectIcon = (value) =>
    subjectIcons[(value || "").toLowerCase()] || "▤";

  return (
    <section className="notes-page">
      {/* Background doodles */}
      <div className="notes-doodle" aria-hidden="true">
        <div className="notes-universe-star star-1">✦</div>
        <div className="notes-universe-star star-2">✧</div>
        <div className="notes-universe-star star-3">✦</div>
        <div className="notes-universe-star star-4">·</div>

        <div className="notes-planet">
          <div className="notes-planet-ring" />
        </div>

        <div className="notes-orbit-dot" />

        <div className="notes-doodle-book">
          <div className="notes-book-left" />
          <div className="notes-book-right" />
          <div className="notes-book-line notes-line-1" />
          <div className="notes-book-line notes-line-2" />
        </div>

        <div className="notes-floating-pencil" />

        <div className="notes-sparkle notes-sparkle-1">✧</div>
        <div className="notes-sparkle notes-sparkle-2">✦</div>

        <div className="notes-doodle-page">
          <div />
          <div />
          <div />
          <div />
        </div>
      </div>

      <div className="notes-content">
        {/* Header */}
        <header className="notes-header">
          <div>
            <h1 className="notes-title">My Notes</h1>
            <p className="notes-subtitle">All your notes in one place</p>
          </div>

          <button
            type="button"
            className="create-note-btn"
            onClick={showForm ? closeForm : openCreateForm}
          >
            <span>{showForm ? "×" : "+"}</span>
            {showForm ? "Close Form" : "Create Note"}
          </button>
        </header>

        {/* Create and edit form */}
        {showForm && (
          <form className="note-form" onSubmit={handleSaveNote} noValidate>
            <h2>{editingNoteId !== null ? "Edit Note" : "Create a new note"}</h2>

            <FormField
              id="note-title"
              label="Note title"
              type="text"
              placeholder="e.g. Java OOP Revision"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              error={errors.title}
              ref={titleInputRef}
              maxLength={80}
            />

            <FormField
              id="note-subject"
              label="Subject"
              type="text"
              placeholder="e.g. DBMS, Java, Python..."
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              error={errors.subject}
              maxLength={40}
            />

            <FormField
              id="note-content"
              label="Note content"
              as="textarea"
              placeholder="Write your notes here..."
              rows="5"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              error={errors.content}
            />

            <div className="note-form-actions">
              <button type="submit" className="save-note-btn">
                {editingNoteId !== null ? "Save Changes" : "Save Note"}
              </button>

              <button
                type="button"
                className="cancel-edit-btn"
                onClick={closeForm}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Search, filters and sorting */}
        <div className="notes-toolbar">
          <div className="notes-search">
            <span className="search-icon">⌕</span>

            <input
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search notes"
            />

            {search && (
              <button
                className="clear-search-btn"
                onClick={() => setSearch("")}
                type="button"
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="notes-filters">
            {["All","Favorites"].map((filter) => (
              <button
                key={filter}
                type="button"
                className={`notes-filter ${
                  activeFilter === filter ? "active" : ""
                }`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter === "All" ? "All notes" : filter}
              </button>
            ))}
          </div>

          <select
            className="notes-sort"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
            aria-label="Sort notes"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        {/* Notes grid */}
        {filteredNotes.length > 0 ? (
          <div className="notes-grid">
            {filteredNotes.map((note) => (
              <article
                className={`note-card subject-${getSubjectClass(note.subject)}`}
                key={note.id}
              >
                <div className="note-card-top">
                  <span className="note-subject">
                    <span className="subject-icon">
                      {getSubjectIcon(note.subject)}
                    </span>
                    {note.subject}
                  </span>

                  <button
                    type="button"
                    className={`favorite-btn ${
                      note.favorite ? "is-favorite" : ""
                    }`}
                    onClick={() => toggleFavoriteNote(note.id)}
                    aria-label={
                      note.favorite
                        ? "Remove from favorites"
                        : "Add to favorites"
                    }
                    title={
                      note.favorite
                        ? "Remove from favorites"
                        : "Add to favorites"
                    }
                  >
                    {note.favorite ? "★" : "☆"}
                  </button>
                </div>

                <div
                  className="note-card-body"
                  onClick={() => setSelectedNoteId(note.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedNoteId(note.id);
                    }
                  }}
                  aria-label={`Read ${note.title}`}
                >
                  <h3>{note.title}</h3>
                  <p className="note-card-content">{note.content}</p>

                  <div className="note-card-date">
                    <span>◷</span>
                    Updated {formatDate(note.updatedAt || note.date)}
                  </div>
                </div>

                <div className="note-card-actions">
                  <button
                    type="button"
                    className="read-note-btn"
                    onClick={() => setSelectedNoteId(note.id)}
                  >
                    Read note <span>↗</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="notes-empty">
            <div className="empty-icon">▤</div>
            <h3>{notes.length === 0 ? "No notes yet" : "No notes found"}</h3>
            <p>
              {notes.length === 0
                ? "Create your first note to get started."
                : "Try another search or create a new note."}
            </p>

            <button
              type="button"
              className="create-note-btn"
              onClick={openCreateForm}
            >
              + Create Note
            </button>
          </div>
        )}

        {/* Read note modal */}
        {selectedNote && (
          <div
            className="note-modal-overlay"
            onClick={closeModal}
          >
            <div
              className="note-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="selected-note-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="note-modal-header">
                <span className="note-subject">
                  <span className="subject-icon">
                    {getSubjectIcon(selectedNote.subject)}
                  </span>
                  {selectedNote.subject}
                </span>

                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={closeModal}
                  aria-label="Close note"
                >
                  ×
                </button>
              </div>

              <h2 id="selected-note-title">{selectedNote.title}</h2>

              <p className="note-modal-date">
                Created on {formatDate(selectedNote.date)}
              </p>

              <p className="note-modal-content">{selectedNote.content}</p>

              <div className="note-modal-actions">
                <button
                  type="button"
                  className="modal-favorite-btn"
                  onClick={() => toggleFavoriteNote(selectedNote.id)}
                >
                  {selectedNote.favorite
                    ? "★ Remove Favorite"
                    : "☆ Add Favorite"}
                </button>

                <button
                  type="button"
                  className="modal-favorite-btn"
                  onClick={() => handleEditNote(selectedNote)}
                >
                  ✎ Edit Note
                </button>

                {confirmingDelete ? (
                  <>
                    <button
                      type="button"
                      className="delete-note-btn"
                      onClick={() => handleDeleteNote(selectedNote.id)}
                    >
                      Yes, delete
                    </button>
                    <button
                      type="button"
                      className="modal-favorite-btn"
                      onClick={() => setConfirmingDelete(false)}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="delete-note-btn"
                    onClick={() => setConfirmingDelete(true)}
                  >
                    Delete Note
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default Notes;