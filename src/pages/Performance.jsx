import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useStudy } from "../hooks/useStudy.js";
import {
  averageQuizScore,
  buildRecentActivity,
  focusMinutesPerDay,
  quizAverageByTopic,
  totalFocusMinutes,
} from "../utils/stats.js";
import { formatDate, formatMinutes } from "../utils/dateHelpers.js";
import "./Performance.css";

// Colors used for the topic bars (they repeat if there are more topics)
const TOPIC_COLORS = ["#a78bfa", "#60a5fa", "#fbbf24", "#f472b6", "#34d399"];

// Chart periods: label -> number of days
const PERIODS = { "Last 7 days": 7, "Last 14 days": 14 };

// Icon + color for each kind of activity
const ACTIVITY_STYLE = {
  quiz: { icon: "✓", color: "activity-purple" },
  focus: { icon: "◷", color: "activity-green" },
  note: { icon: "▤", color: "activity-blue" },
};

function Performance() {
  const { tasks, notes, quizAttempts, focusSessions } = useStudy();
  const videos = useSelector((state) => state.videos.videos);

  const [period, setPeriod] = useState("Last 7 days");

  // ----- Calculations (all from real saved data) -----
  const quizAverage = averageQuizScore(quizAttempts);
  const focusTotal = totalFocusMinutes(focusSessions);
  const completedTasks = tasks.filter((task) => task.completed).length;
  const watchedVideos = videos.filter((video) => video.completed).length;

  // useMemo: these lists are only rebuilt when the data (or period) changes
  const chartData = useMemo(
    () => focusMinutesPerDay(focusSessions, PERIODS[period]),
    [focusSessions, period]
  );
  const topicData = useMemo(() => quizAverageByTopic(quizAttempts), [quizAttempts]);
  const activities = useMemo(
    () => buildRecentActivity({ attempts: quizAttempts, sessions: focusSessions, notes }),
    [quizAttempts, focusSessions, notes]
  );

  // The tallest bar decides the chart height (minimum 30 so an empty chart looks fine)
  const maxMinutes = Math.max(30, ...chartData.map((day) => day.minutes));
  const axisLabels = [1, 0.75, 0.5, 0.25, 0].map((part) => Math.round(maxMinutes * part));
  const periodMinutes = chartData.reduce((total, day) => total + day.minutes, 0);

  return (
    <section className="performance-page">
      <header className="performance-header">
        <div className="performance-header-content">
          <p className="performance-eyebrow">
            YOUR LEARNING JOURNEY
          </p>

          <h1>
            Performance <span>Analysis</span>
          </h1>

          <p className="performance-subtitle">
            Track your progress, understand your strengths and keep improving.
          </p>
        </div>

        <div className="performance-header-icon" aria-hidden="true">
          ✦
        </div>

        <div className="performance-doodle doodle-one" aria-hidden="true">
          ✧
        </div>
        <div className="performance-doodle doodle-two" aria-hidden="true">
          ✦
        </div>
        <div className="performance-doodle doodle-three" aria-hidden="true">
          ◦
        </div>
      </header>

      <section className="performance-stats" aria-label="Summary numbers">
        <div className="performance-stat-card">
          <div className="performance-stat-top">
            <span className="performance-stat-icon stat-purple" aria-hidden="true">◈</span>
            <span className="performance-stat-label">Quiz average</span>
          </div>
          <h2>{quizAverage === null ? "—" : `${quizAverage}%`}</h2>
          <p className="performance-stat-caption">
            {quizAttempts.length === 0
              ? "No quizzes taken yet"
              : `Across ${quizAttempts.length} quiz${quizAttempts.length === 1 ? "" : "zes"}`}
          </p>
        </div>

        <div className="performance-stat-card">
          <div className="performance-stat-top">
            <span className="performance-stat-icon stat-pink" aria-hidden="true">◷</span>
            <span className="performance-stat-label">Focus time</span>
          </div>
          <h2>{formatMinutes(focusTotal)}</h2>
          <p className="performance-stat-caption">
            {focusSessions.length} Pomodoro session{focusSessions.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="performance-stat-card">
          <div className="performance-stat-top">
            <span className="performance-stat-icon stat-green" aria-hidden="true">✓</span>
            <span className="performance-stat-label">Tasks completed</span>
          </div>
          <h2>
            {completedTasks}/{tasks.length}
          </h2>
          <p className="performance-stat-caption">
            {tasks.length === 0
              ? "No tasks added yet"
              : `${Math.round((completedTasks / tasks.length) * 100)}% finished`}
          </p>
        </div>

        <div className="performance-stat-card">
          <div className="performance-stat-top">
            <span className="performance-stat-icon stat-blue" aria-hidden="true">▶</span>
            <span className="performance-stat-label">Videos watched</span>
          </div>
          <h2>
            {watchedVideos}/{videos.length}
          </h2>
          <p className="performance-stat-caption">
            {videos.length === 0 ? "No videos saved yet" : "From your YouTube list"}
          </p>
        </div>
      </section>

      <section className="performance-main-grid">
        <div className="performance-panel progress-panel">
          <div className="performance-panel-heading">
            <div>
              <h2>Focus Time</h2>
              <p>Minutes studied each day with the Pomodoro timer</p>
            </div>

            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              aria-label="Select chart time period"
              className="performance-period-select"
            >
              {Object.keys(PERIODS).map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </div>

          <div className="progress-chart">
            <div className="chart-y-axis" aria-hidden="true">
              {axisLabels.map((label, index) => (
                <span key={index}>{label}m</span>
              ))}
            </div>

            <div className="chart-content">
              <div className="chart-grid-lines" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className="chart-bars">
                {chartData.map((day) => (
                  <div className="chart-bar-column" key={day.key}>
                    <span className="chart-bar-value">{day.minutes > 0 ? `${day.minutes}m` : ""}</span>

                    <div className="chart-bar-track">
                      <div
                        className="chart-bar"
                        style={{ height: `${(day.minutes / maxMinutes) * 100}%` }}
                        title={`${day.label}: ${day.minutes} minutes`}
                      />
                    </div>

                    <span className="chart-month">{day.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="performance-chart-note">
            {periodMinutes === 0
              ? "No focus sessions in this period. Finish a Pomodoro session to see your bars grow."
              : `${formatMinutes(periodMinutes)} of focus time in this period.`}
          </p>
        </div>

        <div className="performance-panel subjects-panel">
          <div className="performance-panel-heading">
            <div>
              <h2>Quiz Performance</h2>
              <p>Average score for each quiz topic</p>
            </div>
          </div>

          {topicData.length === 0 ? (
            <p className="performance-empty">
              No quiz results yet. Generate a quiz and submit it to see your scores here.
            </p>
          ) : (
            <>
              <div className="subject-list">
                {topicData.map((topic, index) => (
                  <div className="subject-row" key={topic.name}>
                    <div className="subject-row-info">
                      <span className="subject-name">{topic.name}</span>
                      <span className="subject-score">{topic.score}%</span>
                    </div>

                    <div className="subject-progress-track">
                      <div
                        className="subject-progress-fill"
                        style={{
                          width: `${topic.score}%`,
                          backgroundColor: TOPIC_COLORS[index % TOPIC_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="subject-average">
                <div>
                  <span className="average-dot" />
                  <span>Average score</span>
                </div>
                <strong>{quizAverage}%</strong>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="performance-panel activity-panel">
        <div className="performance-panel-heading">
          <div>
            <h2>Recent Activity</h2>
            <p>Your latest quizzes, focus sessions and notes</p>
          </div>
        </div>

        {activities.length === 0 ? (
          <p className="performance-empty">
            Nothing here yet. Your activity will appear as you use StudySphere.
          </p>
        ) : (
          <div className="activity-list">
            {activities.map((activity) => (
              <div className="activity-item" key={activity.id}>
                <div className={`activity-icon ${ACTIVITY_STYLE[activity.type].color}`} aria-hidden="true">
                  {ACTIVITY_STYLE[activity.type].icon}
                </div>

                <div className="activity-info">
                  <h3>{activity.title}</h3>
                  <p>
                    {activity.detail} · {formatDate(activity.time)}
                  </p>
                </div>

                <span className="activity-result">{activity.result}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="performance-disclaimer">
        All numbers are calculated from the activity saved in this browser.
      </p>
    </section>
  );
}

export default Performance;
