import { SearchX, AlertTriangle } from "lucide-react";

// One small component for the three "states" of a page that loads data:
//   loading -> spinner      empty -> "nothing found"      error -> message + Retry button
// Props: kind, title, text, onRetry
function StateMessage({ kind, title, text, onRetry }) {
  if (kind === "loading") {
    return (
      <div className="state-box" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>{text || "Loading..."}</p>
      </div>
    );
  }

  const Icon = kind === "error" ? AlertTriangle : SearchX;

  return (
    <div className="state-box" role={kind === "error" ? "alert" : "status"}>
      <Icon size={32} aria-hidden="true" />
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {kind === "error" && onRetry && (
        <button type="button" className="add-task-btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export default StateMessage;
