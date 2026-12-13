import { Outlet } from "react-router-dom";
import Sidebar from "./sidebar.jsx";

// Layout = the part of the screen that stays the same on every page.
// <Outlet /> is the place where the page for the current URL is shown.
// This is called "nested routing": pages are children of the Layout route.
function Layout() {
  return (
    <div className="app">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar />

      <main className="main-content" id="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
