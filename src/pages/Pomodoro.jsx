
import { useTimer } from "../hooks/useTimer.js";
import { useStudy } from "../hooks/useStudy.js";
import { formatClock, toDateKey } from "../utils/dateHelpers.js";
import { focusMinutesOnDay, totalFocusMinutes } from "../utils/stats.js";
import { FOCUS_OPTIONS } from "../utils/config.js";
import "./Pomodoro.css";

function Pomodoro() {
  // The timer itself lives in TimerProvider so it keeps running on other pages
  const {
    mode,
    focusMinutes,
    totalMinutes,
    timeLeft,
    isRunning,
    message,
    startPause,
    resetTimer,
    changeMode,
    changeDuration,
  } = useTimer();

  // Real study numbers saved from finished focus sessions
  const { focusSessions } = useStudy();
  const todayMinutes = focusMinutesOnDay(focusSessions, toDateKey(new Date()));

  // Percentage of time still left (used to draw the circle)
  const progress = Math.max(0, Math.min(100, (timeLeft / (totalMinutes * 60)) * 100));

  return (
    <section className="pomodoro-page">
      {/* Decorative doodles */}
      <div className="extra-doodles" aria-hidden="true">
        {[
          "✦", "✧", "♡", "✩", "☾", "⋆", "✎", "✦",
          "☼", "✧", "♡", "✩", "⋆", "☾", "✦", "✧",
          "✩", "♡", "⋆", "✦", "☼", "✧", "✩", "⋆",
          "♡", "✦", "☾", "✧", "✩", "⋆"
        ].map((doodle, index) => (
          <span
            className={`tiny-doodle doodle-${index + 1}`}
            key={index}
          >
            {doodle}
          </span>
        ))}
      </div>

      {/* Book illustration */}
      <svg
        className="pomodoro-doodle book-doodle"
        viewBox="0 0 100 75"
        aria-hidden="true"
      >
        <path d="M50 16 C35 4 18 7 5 13 L10 62 C24 55 39 57 50 68 C61 57 76 55 90 62 L95 13 C82 7 65 4 50 16Z" />
        <path d="M50 16 V68 M17 22 Q32 15 42 24 M16 34 Q31 27 42 36 M58 24 Q69 15 84 22 M58 36 Q69 27 84 34" />
      </svg>

      {/* Coffee illustration */}
      <svg
        className="pomodoro-doodle coffee-doodle"
        viewBox="0 0 80 85"
        aria-hidden="true"
      >
        <path d="M15 35 H55 V61 Q55 72 43 72 H27 Q15 72 15 61Z" />
        <path d="M55 41 H62 Q73 41 69 52 Q67 59 55 58 M22 79 H59" />
        <path d="M25 25 Q18 17 26 10 M38 25 Q31 17 39 10 M49 25 Q42 17 50 10" />
      </svg>

      {/* Clock illustration */}
      <svg
        className="pomodoro-doodle clock-doodle"
        viewBox="0 0 80 80"
        aria-hidden="true"
      >
        <circle cx="40" cy="42" r="30" />
        <path d="M40 23 V42 L54 50 M29 5 H51 M40 5 V12" />
      </svg>

      {/* Pencil illustration */}
      <svg
        className="pomodoro-doodle pencil-doodle"
        viewBox="0 0 110 35"
        aria-hidden="true"
      >
        <path d="M8 25 L78 5 L91 10 L21 30Z M78 5 L82 17 M8 25 L3 33 L21 30 M31 18 L44 25" />
      </svg>

      <header className="pomodoro-heading">
        <p>STAY FOCUSED</p>
        <h1>
          Pomodoro <span>Timer</span>
        </h1>
        <div className="focus-line" />
        <p className="pomodoro-subtitle">
          Small steps. Deep focus. Better days.
        </p>
      </header>

      {/* Timer circle */}
      <section className="timer-doodle">
        <div
          className="simple-progress"
          style={{ "--progress": `${progress}%` }}
        >
          <div className="timer-content">
            <span className="timer-mode">{mode.toUpperCase()}</span>
            <div className="timer-number">{formatClock(timeLeft)}</div>
            <span className="timer-session">
              {mode === "Focus" ? "STUDY SESSION" : "TIME FOR YOURSELF"}
            </span>
          </div>
        </div>
      </section>

      {/* Timer modes */}
      <div className="timer-controls mode-controls">
        {["Focus", "Short Break", "Long Break"].map((item) => (
          <button
            type="button"
            key={item}
            className={`timer-start ${mode === item ? "active-mode" : ""}`}
            onClick={() => changeMode(item)}
          >
            {item.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Focus durations */}
      {mode === "Focus" && (
        <div className="timer-controls duration-controls">
          {FOCUS_OPTIONS.map((minutes) => (
            <button
              type="button"
              key={minutes}
              className={`timer-start duration-button ${
                focusMinutes === minutes ? "active-mode" : ""
              }`}
              onClick={() => changeDuration(minutes)}
            >
              {minutes} MIN
            </button>
          ))}
        </div>
      )}

      {/* Start, pause and reset */}
      <div className="timer-controls action-controls">
        <button
          type="button"
          className="timer-start main-action"
          onClick={startPause}
        >
          {isRunning
            ? "PAUSE"
            : timeLeft === 0
            ? "START AGAIN"
            : timeLeft < totalMinutes * 60
            ? "RESUME"
            : "START"}
        </button>

        <button
          type="button"
          className="timer-reset"
          onClick={resetTimer}
          aria-label="Reset timer"
          title="Reset timer"
        >
          ↻
        </button>
      </div>

      {message && (
        <p className="timer-status" role="status" aria-live="polite">
          {message}
        </p>
      )}

      {/* Study statistics */}
      <section className="session-info">
        <div>
          <span>COMPLETED SESSIONS</span>
          <strong>{focusSessions.length}</strong>
        </div>

        <div className="info-divider" />

        <div>
          <span>FOCUS MINUTES</span>
          <strong>{totalFocusMinutes(focusSessions)}</strong>
        </div>

        <div className="info-divider" />

        <div>
          <span>FOCUS TODAY</span>
          <strong>{todayMinutes} MIN</strong>
        </div>
      </section>
    </section>
  );
}

export default Pomodoro;


