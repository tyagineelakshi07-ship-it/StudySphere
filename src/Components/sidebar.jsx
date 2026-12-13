import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  Home,
  NotebookPen,
  Timer,
  ListTodo,
  Brain,
  PlaySquare,
  ChartNoAxesColumn,
  Settings,
  Info,
  ChevronRight,
  Sparkles,
  Menu,
  X,
} from "lucide-react";
import { useStudy } from "../hooks/useStudy.js";

// All menu links in one list, so the menu is created with .map()
const MENU_ITEMS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/notes", label: "Notes", icon: NotebookPen },
  { to: "/pomodoro", label: "Pomodoro", icon: Timer },
  { to: "/todo", label: "Todo List", icon: ListTodo },
  { to: "/quiz-generator", label: "Quiz Generator", icon: Brain },
  { to: "/youtube", label: "YouTube Manager", icon: PlaySquare },
  { to: "/performance", label: "Performance", icon: ChartNoAxesColumn },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/about", label: "About Us", icon: Info },
];

function Sidebar() {
  const { user } = useStudy();
  // On small screens the menu is hidden until the button is pressed
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);
  const displayName = user ? user.name : "Guest";

  return (
    <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
      {/* Logo */}
      <div className="logo">
        <Sparkles className="logo-icon" size={17} aria-hidden="true" />
        <span className="logo-white">Study</span>
        <span>Sphere</span>
      </div>

      {/* Menu button (only visible on mobile) */}
      <button
        type="button"
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        aria-controls="main-navigation"
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Navigation: NavLink adds the "active" class to the current page */}
      <nav className="nav-menu" id="main-navigation" aria-label="Main navigation">
        {MENU_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
            onClick={closeMenu}
            title={label}
          >
            <Icon size={17} aria-hidden="true" />
            <p>{label}</p>
          </NavLink>
        ))}
      </nav>

      {/* Profile: shows the logged-in user or "Guest" */}
      <Link to="/settings" className="profile" onClick={closeMenu}>
        <div className="profile-avatar" aria-hidden="true">
          {displayName[0].toUpperCase()}
        </div>

        <div className="profile-info">
          <p>{displayName}</p>
          <span>{user ? "View Profile" : "Log in"}</span>
        </div>

        <ChevronRight className="profile-arrow" size={15} aria-hidden="true" />
      </Link>
    </aside>
  );
}

export default Sidebar;
