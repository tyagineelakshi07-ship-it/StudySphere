import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

// Shown when the URL does not match any route
function NotFound() {
  return (
    <section className="page-content">
      <div className="page-content-inner">
        <div className="glass-card state-box">
          <Compass size={36} aria-hidden="true" />
          <h1>Page not found</h1>
          <p>The page you are looking for does not exist.</p>
          <Link to="/" className="add-task-btn">
            Go back home
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NotFound;
