import { useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";

import FormField from "../Components/FormField.jsx";
import { addVideo, editVideo, toggleVideo, deleteVideo } from "../slices/videoSlice.js";
import { validateVideo } from "../utils/validators.js";

import "./YoutubeManager.css";

function YouTubeManager() {
  const dispatch = useDispatch();
  const videos = useSelector((state) => state.videos.videos);

  // Controlled form fields
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [subject, setSubject] = useState("");
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState("");

  // Search + filter
  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");

  function resetForm() {
    setTitle("");
    setUrl("");
    setSubject("");
    setErrors({});
    setEditingId(null);
  }

  function handleSaveVideo(event) {
    event.preventDefault();

    // While editing, exclude the current video from duplicate-link checking.
    const videosToCheck = editingId === null
      ? videos
      : videos.filter((video) => video.id !== editingId);
    const foundErrors = validateVideo({ title, url, subject }, videosToCheck);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return;

    const changes = {
      title: title.trim(),
      url: url.trim(),
      subject: subject.trim(),
    };

    if (editingId !== null) {
      dispatch(editVideo({ id: editingId, changes }));
      setNotice("Video updated successfully.");
    } else {
      dispatch(addVideo(changes));
      setNotice("Video saved successfully.");
    }
    resetForm();
  }

  function handleEdit(video) {
    setEditingId(video.id);
    setTitle(video.title);
    setUrl(video.url);
    setSubject(video.subject);
    setErrors({});
    setNotice("");
    document.getElementById("video-title")?.focus();
  }

  function handleDelete(video) {
    dispatch(deleteVideo(video.id));
    if (editingId === video.id) resetForm();
    setNotice("Video deleted.");
  }

  const completedCount = videos.filter((video) => video.completed).length;

  const subjects = useMemo(
    () => ["All", ...new Set(videos.map((video) => video.subject))],
    [videos]
  );

  const filteredVideos = useMemo(() => {
    const searchText = search.trim().toLowerCase();
    return videos.filter((video) => {
      const matchesSearch =
        video.title.toLowerCase().includes(searchText) ||
        video.subject.toLowerCase().includes(searchText);
      const matchesSubject = selectedSubject === "All" || video.subject === selectedSubject;
      return matchesSearch && matchesSubject;
    });
  }, [videos, search, selectedSubject]);

  return (
    <section className="youtube-page">
      <header className="youtube-header">
        <h1>YouTube Manager</h1>
        <p>Save and organize your study videos in one place 🎥</p>
      </header>

      <div className="add-video-box">
        <h2>{editingId !== null ? "✏️ Edit Study Video" : "➕ Add Study Video"}</h2>

        <form onSubmit={handleSaveVideo} noValidate>
          <FormField
            id="video-title"
            label="Video Title"
            type="text"
            placeholder="Enter video title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            error={errors.title}
          />

          <FormField
            id="video-url"
            label="YouTube Video Link"
            type="url"
            placeholder="Paste YouTube video link here"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            error={errors.url}
          />

          <FormField
            id="video-subject"
            label="Subject"
            type="text"
            placeholder="Enter subject name"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            error={errors.subject}
          />

          <div className="youtube-form-actions">
            <button type="submit">{editingId !== null ? "Update Video" : "Save Video"}</button>
            {editingId !== null && (
              <button type="button" className="youtube-cancel-btn" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <p className="youtube-notice" role="status" aria-live="polite">{notice}</p>

      <div className="videos-section">
        <h2>📚 My Study Videos</h2>

        <p className="youtube-progress">
          Completed: {completedCount} / {videos.length} videos
        </p>

        {videos.length > 0 && (
          <>
            <input
              type="search"
              placeholder="Search by title or subject..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search study videos"
            />

            <select
              value={selectedSubject}
              onChange={(event) => setSelectedSubject(event.target.value)}
              aria-label="Filter videos by subject"
            >
              {subjects.map((subjectName) => (
                <option key={subjectName} value={subjectName}>
                  {subjectName === "All" ? "All Subjects" : subjectName}
                </option>
              ))}
            </select>
          </>
        )}

        {videos.length === 0 ? (
          <p className="youtube-empty">No videos saved yet. Add your first study video above.</p>
        ) : filteredVideos.length === 0 ? (
          <p className="youtube-empty">No matching videos found.</p>
        ) : (
          filteredVideos.map((video) => (
            <div className="video-card" key={video.id}>
              <div className="video-icon" aria-hidden="true">▶</div>

              <div className="video-info">
                <h3>{video.title}</h3>
                <p>Subject: {video.subject}</p>
                {video.url && (
                  <a href={video.url} target="_blank" rel="noopener noreferrer">
                    Watch Video ↗
                  </a>
                )}
              </div>

              <button
                type="button"
                className={video.completed ? "video-status completed" : "video-status not-watched"}
                onClick={() => dispatch(toggleVideo(video.id))}
                aria-pressed={video.completed}
              >
                {video.completed ? "✓ Completed" : "☐ Not Watched"}
              </button>

              <button
                type="button"
                className="youtube-edit-btn"
                onClick={() => handleEdit(video)}
                aria-label={`Edit ${video.title}`}
                title="Edit video"
              >
                Edit
              </button>

              <button
                type="button"
                className="youtube-delete-btn"
                onClick={() => handleDelete(video)}
                aria-label={`Delete ${video.title}`}
                title="Delete video"
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default YouTubeManager;
