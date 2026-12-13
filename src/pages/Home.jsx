import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Timer, ListTodo, NotebookPen, PlaySquare, Brain, Plus } from "lucide-react";

import { useStudy } from "../hooks/useStudy.js";
import { getGreeting, toDateKey, formatMinutes } from "../utils/dateHelpers.js";
import { focusMinutesOnDay, averageQuizScore } from "../utils/stats.js";
import "./Home.css";

// One small card showing a number. Props: icon, label, value, caption, link target.
function StatCard({ icon: Icon, label, value, caption, to }) {
  return (
    <Link to={to} className="stat-card">
      <span className="stat-icon" aria-hidden="true">
        <Icon size={18} />
      </span>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-caption">{caption}</span>
    </Link>
  );
}

function Home() {
  // Data from Context (tasks, notes, ...) and from Redux (videos)
  const { user, settings, tasks, notes, quizAttempts, focusSessions } = useStudy();
  const videos = useSelector((state) => state.videos.videos);

  // First name only: "Neelakshi Tyagi" -> "Neelakshi"
  const firstName = user ? user.name.split(" ")[0] : "Student";

  // ----- Numbers shown on the dashboard (all come from real saved data) -----
  const todayMinutes = focusMinutesOnDay(focusSessions, toDateKey(new Date()));
  const goalMinutes = settings.dailyGoalMinutes;
  const goalPercent = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100));

  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.filter((task) => !task.completed);
  const watchedVideos = videos.filter((video) => video.completed).length;
  const quizAverage = averageQuizScore(quizAttempts);

  return (
    <div className="home-wrapper">
      {/* ================= HERO (welcome + doodles) ================= */}
      <section className="home-page" aria-labelledby="home-title">
        <div className="welcome-section">
          <p className="small-text">{getGreeting()},</p>

          <h1 id="home-title">
            {firstName}
            <span></span>
          </h1>

          <div className="name-underline"></div>
        </div>

      {/* Open Book */}
      <svg className="doodle-svg book-doodle" viewBox="0 0 180 140">
        <path d="M20 45 Q55 20 85 45 L85 120 Q52 95 20 115 Z" />
        <path d="M85 45 Q120 20 155 45 L155 115 Q120 95 85 120 Z" />
        <path d="M85 45 L85 120" />
        <path d="M35 55 Q55 45 72 55" />
        <path d="M35 68 Q55 58 72 68" />
        <path d="M98 55 Q120 45 140 55" />
        <path d="M98 68 Q120 58 140 68" />
        <path d="M52 22 L78 5" />
      </svg>

      {/* Clock */}
      <svg className="doodle-svg clock-doodle" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="45" />
        <circle cx="60" cy="60" r="3" />
        <path d="M60 60 L60 32" />
        <path d="M60 60 L80 70" />
        <path d="M60 10 L60 16" />
        <path d="M110 60 L104 60" />
        <path d="M60 110 L60 104" />
        <path d="M10 60 L16 60" />
      </svg>

      {/* Paper Plane */}
      <svg className="doodle-svg plane-doodle" viewBox="0 0 160 120">
        <path d="M15 60 L145 15 L95 105 L72 70 Z" />
        <path d="M72 70 L145 15" />
        <path d="M72 70 L68 100" />
        <path d="M72 70 L115 58" />
      </svg>

      {/* Coffee Cup */}
      <svg className="doodle-svg coffee-doodle" viewBox="0 0 120 120">
        <path d="M25 45 L90 45 L82 95 L35 95 Z" />
        <path d="M90 55 Q112 52 105 72 Q101 82 85 78" />
        <path d="M42 32 Q35 20 45 12" />
        <path d="M60 32 Q53 20 63 12" />
        <path d="M78 32 Q71 20 81 12" />
        <path d="M20 101 Q58 110 98 101" />
      </svg>

      {/* Laptop */}
      <svg className="doodle-svg laptop-doodle" viewBox="0 0 180 130">
        <rect x="35" y="20" width="110" height="70" rx="5" />
        <path d="M20 105 L160 105 L145 118 L35 118 Z" />
        <path d="M62 78 L82 78" />
      </svg>

      {/* Plant */}
      <svg className="doodle-svg plant-doodle" viewBox="0 0 140 160">
        <path d="M45 80 Q25 50 40 35 Q60 50 55 78" />
        <path d="M70 75 Q70 35 95 28 Q100 55 76 78" />
        <path d="M58 80 Q55 45 65 20" />
        <path d="M62 75 L62 105" />
        <path d="M35 105 L90 105 L82 145 L45 145 Z" />
        <path d="M45 115 Q62 125 82 115" />
      </svg>

      {/* Small Stars */}
      <span className="star star-one">✦</span>
      <span className="star star-two">✧</span>
      <span className="star star-three">✦</span>

      <span className="tiny-star tiny-one">•</span>
      <span className="tiny-star tiny-two">•</span>
      <span className="tiny-star tiny-three">•</span>
      <span className="tiny-star tiny-four">•</span>
      <span className="tiny-star tiny-five">•</span>

      </section>

      {/* ================= DASHBOARD (real progress) ================= */}
      <section className="dashboard" aria-labelledby="dashboard-title">
        <h2 id="dashboard-title">Your study progress</h2>

        {/* Daily goal */}
        <div className="goal-card">
          <div className="goal-top">
            <span>Today&apos;s focus goal</span>
            <strong>
              {formatMinutes(todayMinutes)} / {formatMinutes(goalMinutes)}
            </strong>
          </div>
          <div
            className="goal-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={goalPercent}
            aria-label="Daily focus goal progress"
          >
            <div className="goal-fill" style={{ width: `${goalPercent}%` }} />
          </div>
          <p className="goal-text">
            {todayMinutes === 0
              ? "No focus time yet today. Start a Pomodoro session!"
              : goalPercent >= 100
              ? "Goal reached. Great job today!"
              : `${goalPercent}% of your daily goal is done.`}
          </p>
        </div>

        {/* Stat cards */}
        <div className="stat-grid">
          <StatCard
            icon={Timer}
            label="Focus sessions"
            value={focusSessions.length}
            caption="Completed Pomodoros"
            to="/pomodoro"
          />
          <StatCard
            icon={ListTodo}
            label="Tasks done"
            value={`${completedTasks}/${tasks.length}`}
            caption={tasks.length === 0 ? "No tasks yet" : `${pendingTasks.length} still pending`}
            to="/todo"
          />
          <StatCard
            icon={NotebookPen}
            label="Notes"
            value={notes.length}
            caption="Saved in this browser"
            to="/notes"
          />
          <StatCard
            icon={PlaySquare}
            label="Videos watched"
            value={`${watchedVideos}/${videos.length}`}
            caption={videos.length === 0 ? "No videos saved" : "From your list"}
            to="/youtube"
          />
          <StatCard
            icon={Brain}
            label="Quiz average"
            value={quizAverage === null ? "—" : `${quizAverage}%`}
            caption={quizAverage === null ? "No quizzes taken" : `${quizAttempts.length} ${quizAttempts.length === 1 ? "quiz" : "quizzes"} taken`}
            to="/performance"
          />
        </div>

        {/* Up next + quick actions */}
        <div className="dashboard-row">
          <div className="dashboard-card">
            <h3>Up next</h3>
            {pendingTasks.length === 0 ? (
              <p className="dashboard-empty">
                No pending tasks. <Link to="/todo">Add a task</Link> to plan your study.
              </p>
            ) : (
              <ul className="next-list">
                {pendingTasks.slice(0, 3).map((task) => (
                  <li key={task.id}>{task.text}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="dashboard-card">
            <h3>Quick actions</h3>
            <div className="quick-actions">
              <Link to="/pomodoro" className="quick-link">
                <Timer size={16} aria-hidden="true" /> Start focus session
              </Link>
              <Link to="/notes" className="quick-link">
                <Plus size={16} aria-hidden="true" /> Write a note
              </Link>
              <Link to="/quiz-generator" className="quick-link">
                <Brain size={16} aria-hidden="true" /> Make a quiz
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
