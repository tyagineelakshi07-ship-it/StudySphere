import { useState } from "react";
import { useDispatch } from "react-redux";

import FormField from "../Components/FormField.jsx";
import { useStudy } from "../hooks/useStudy.js";
import { clearVideos } from "../slices/videoSlice.js";
import { hashPassword } from "../utils/auth.js";
import { askNotificationPermission } from "../utils/alerts.js";
import { isValidEmail, isValidPhone } from "../utils/validators.js";
import "./Settings.css";

const EMPTY_FORM = { name: "", email: "", phone: "", password: "", confirmPassword: "" };
const EMPTY_SECURITY = { currentPassword: "", newPassword: "", confirmNewPassword: "" };

// Accounts are saved in the browser only (there is no server in this project)
function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("studyUsers")) || [];
  } catch {
    return [];
  }
}

function Settings() {
  const dispatch = useDispatch();
  const { user, setUser, settings, updateSettings, resetAllData } = useStudy();

  const [activeTab, setActiveTab] = useState("General");
  const [mode, setMode] = useState("login"); // "login" or "signup"
  const [form, setForm] = useState(EMPTY_FORM);
  const [security, setSecurity] = useState(EMPTY_SECURITY);

  // Preferences form (a copy of the saved settings that the user can edit)
  const [prefs, setPrefs] = useState(settings);
  const [prefsError, setPrefsError] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const [modal, setModal] = useState({ show: false, message: "", type: "success" });

  function showModal(message, type = "success") {
    setModal({ show: true, message, type });
  }

  // One handler for all text fields: the input "name" tells us which field changed
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function handleSecurityChange(event) {
    setSecurity({ ...security, [event.target.name]: event.target.value });
  }

  // ---------- Sign up ----------
  async function handleSignup(event) {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.password || !form.confirmPassword) {
      showModal("Please fill in all fields.", "error");
      return;
    }
    if (!isValidEmail(form.email)) {
      showModal("Please enter a valid email address.", "error");
      return;
    }
    if (!isValidPhone(form.phone)) {
      showModal("Enter a valid 10-digit phone number.", "error");
      return;
    }
    if (form.password.length < 8) {
      showModal("Password must contain at least 8 characters.", "error");
      return;
    }
    if (form.password !== form.confirmPassword) {
      showModal("Passwords do not match.", "error");
      return;
    }

    const users = getUsers();
    const alreadyExists = users.some(
      (item) => item.email.toLowerCase() === form.email.trim().toLowerCase() || item.phone === form.phone.trim()
    );
    if (alreadyExists) {
      showModal("An account with this email or phone already exists.", "error");
      return;
    }

    // "await" waits for the hash to be ready before we continue
    const hashedPassword = await hashPassword(form.password);

    users.push({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      password: hashedPassword,
    });
    localStorage.setItem("studyUsers", JSON.stringify(users));

    setForm(EMPTY_FORM);
    setMode("login");
    showModal("Account created successfully! Please log in.");
  }

  // ---------- Log in ----------
  async function handleLogin(event) {
    event.preventDefault();

    if (!form.email.trim() || !form.phone.trim() || !form.password) {
      showModal("Enter your email, phone number and password.", "error");
      return;
    }

    const hashedPassword = await hashPassword(form.password);

    const foundUser = getUsers().find(
      (item) =>
        item.email.toLowerCase() === form.email.trim().toLowerCase() &&
        item.phone === form.phone.trim() &&
        // "item.password === form.password" lets accounts made before hashing still log in
        (item.password === hashedPassword || item.password === form.password)
    );

    if (!foundUser) {
      showModal("Incorrect email, phone number or password.", "error");
      return;
    }

    // Save only the safe details (never the password) as the logged-in user
    setUser({ name: foundUser.name, email: foundUser.email, phone: foundUser.phone });
    setForm(EMPTY_FORM);
    showModal("Login successful! Welcome, " + foundUser.name + ".");
  }

  function handleLogout() {
    setUser(null);
    setMode("login");
    setActiveTab("General");
    showModal("You have logged out successfully.");
  }

  // ---------- Change password ----------
  async function changePassword(event) {
    event.preventDefault();

    if (!security.currentPassword || !security.newPassword || !security.confirmNewPassword) {
      showModal("Please fill in all password fields.", "error");
      return;
    }
    if (security.newPassword.length < 8) {
      showModal("New password must contain at least 8 characters.", "error");
      return;
    }
    if (security.newPassword !== security.confirmNewPassword) {
      showModal("New passwords do not match.", "error");
      return;
    }

    const users = getUsers();
    const userIndex = users.findIndex((item) => item.email === user.email && item.phone === user.phone);
    if (userIndex === -1) {
      showModal("Please log in to change your password.", "error");
      return;
    }

    const currentHash = await hashPassword(security.currentPassword);
    const savedPassword = users[userIndex].password;
    if (savedPassword !== currentHash && savedPassword !== security.currentPassword) {
      showModal("Current password is incorrect.", "error");
      return;
    }

    users[userIndex].password = await hashPassword(security.newPassword);
    localStorage.setItem("studyUsers", JSON.stringify(users));

    setSecurity(EMPTY_SECURITY);
    showModal("Password changed successfully!");
  }

  // ---------- Preferences ----------
  async function handleNotificationToggle(event) {
    const wantsNotifications = event.target.checked;

    if (wantsNotifications) {
      // The browser asks the user for permission
      const allowed = await askNotificationPermission();
      if (!allowed) {
        showModal("Desktop notifications are blocked in your browser settings.", "error");
        setPrefs({ ...prefs, notificationsOn: false });
        return;
      }
    }
    setPrefs({ ...prefs, notificationsOn: wantsNotifications });
  }

  function savePreferences(event) {
    event.preventDefault();

    const goal = Number(prefs.dailyGoalMinutes);
    if (!Number.isInteger(goal) || goal < 10 || goal > 600) {
      setPrefsError("Daily goal must be a whole number between 10 and 600 minutes.");
      return;
    }

    setPrefsError("");
    updateSettings({ ...prefs, dailyGoalMinutes: goal });

    showModal("Preferences saved.");
  }

  function handleResetAll() {
    resetAllData(); // tasks, notes, quizzes, sessions, settings (Context)
    dispatch(clearVideos()); // videos (Redux)
    setPrefs({ ...settings, dailyGoalMinutes: 60, soundOn: true, notificationsOn: false });
    setConfirmReset(false);
    showModal("All study data has been cleared.");
  }

  return (
    <section className="settings-page">
      <header className="settings-header">
        <h1>Settings</h1>
        <p>Manage your StudySphere account and preferences.</p>
      </header>

      <div className="settings-layout">
        <div className="settings-menu" role="group" aria-label="Settings sections">
          {["General", "Preferences", "Account Security"].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`settings-menu-item ${activeTab === tab ? "active" : ""}`}
              aria-pressed={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="settings-content">
          {/* ---------------- GENERAL: login / sign up / welcome ---------------- */}
          {activeTab === "General" && (
            <>
              {!user ? (
                <>
                  <h2>{mode === "login" ? "Login" : "Create Account"}</h2>

                  <p className="settings-description">
                    {mode === "login"
                      ? "Log in to your StudySphere account."
                      : "Create your new StudySphere account."}
                  </p>

                  <form onSubmit={mode === "login" ? handleLogin : handleSignup} noValidate>
                    {mode === "signup" && (
                      <FormField
                        id="auth-name"
                        label="Full Name"
                        className="setting-field"
                        type="text"
                        name="name"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={handleChange}
                      />
                    )}

                    <FormField
                      id="auth-email"
                      label="Email Address"
                      className="setting-field"
                      type="email"
                      name="email"
                      placeholder="Enter your email address"
                      value={form.email}
                      onChange={handleChange}
                    />

                    <FormField
                      id="auth-phone"
                      label="Phone Number"
                      className="setting-field"
                      type="tel"
                      name="phone"
                      placeholder="Enter 10-digit phone number"
                      value={form.phone}
                      onChange={handleChange}
                    />

                    <FormField
                      id="auth-password"
                      label="Password"
                      className="setting-field"
                      type="password"
                      name="password"
                      placeholder="Enter your password"
                      value={form.password}
                      onChange={handleChange}
                    />

                    {mode === "signup" && (
                      <FormField
                        id="auth-confirm"
                        label="Confirm Password"
                        className="setting-field"
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm your password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                      />
                    )}

                    <button type="submit" className="security-button">
                      {mode === "login" ? "Login" : "Create Account"}
                    </button>
                  </form>

                  <p className="settings-description">
                    {mode === "login" ? "Don't have an account?" : "Already have an account?"}
                  </p>

                  <button
                    type="button"
                    className="back-button"
                    onClick={() => {
                      setMode(mode === "login" ? "signup" : "login");
                      setForm(EMPTY_FORM);
                    }}
                  >
                    {mode === "login" ? "Sign Up" : "Back to Login"}
                  </button>
                </>
              ) : (
                <>
                  <h2>Welcome, {user.name}</h2>

                  <p className="settings-description">You are logged in to your StudySphere account.</p>

                  <div className="account-section">
                    <h3>Account</h3>
                    <p className="settings-description">{user.email}</p>

                    <button type="button" className="logout-button" onClick={handleLogout}>
                      Logout
                    </button>
                  </div>
                </>
              )}
            </>
          )}

          {/* ---------------- PREFERENCES ---------------- */}
          {activeTab === "Preferences" && (
            <>
              <h2>Preferences</h2>
              <p className="settings-description">These choices are saved in this browser.</p>

              <form onSubmit={savePreferences} noValidate>
                <FormField
                  id="pref-goal"
                  label="Daily focus goal (minutes)"
                  className="setting-field"
                  type="number"
                  min="10"
                  max="600"
                  value={prefs.dailyGoalMinutes}
                  onChange={(event) => setPrefs({ ...prefs, dailyGoalMinutes: event.target.value })}
                  error={prefsError}
                />

                <label className="pref-check" htmlFor="pref-sound">
                  <input
                    id="pref-sound"
                    type="checkbox"
                    checked={prefs.soundOn}
                    onChange={(event) => setPrefs({ ...prefs, soundOn: event.target.checked })}
                  />
                  Play a bell sound when the timer ends
                </label>

                <label className="pref-check" htmlFor="pref-notify">
                  <input
                    id="pref-notify"
                    type="checkbox"
                    checked={prefs.notificationsOn}
                    onChange={handleNotificationToggle}
                  />
                  Show a desktop notification when the timer ends
                </label>

                <button type="submit" className="security-button">
                  Save Preferences
                </button>
              </form>

              <div className="account-section danger-zone">
                <h3>Reset data</h3>
                <p className="settings-description">
                  Deletes your tasks, notes, quiz results, focus sessions, videos and preferences from this browser.
                  Accounts are not deleted.
                </p>

                {confirmReset ? (
                  <div className="reset-confirm" role="alertdialog" aria-label="Confirm reset">
                    <span>Are you sure? This cannot be undone.</span>
                    <button type="button" className="logout-button" onClick={handleResetAll}>
                      Yes, delete everything
                    </button>
                    <button type="button" className="back-button" onClick={() => setConfirmReset(false)}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button type="button" className="logout-button" onClick={() => setConfirmReset(true)}>
                    Reset all data
                  </button>
                )}
              </div>
            </>
          )}

          {/* ---------------- ACCOUNT SECURITY ---------------- */}
          {activeTab === "Account Security" && (
            <>
              <h2>Account Security</h2>

              <p className="settings-description">Change your password to keep your account secure.</p>

              {!user ? (
                <p className="settings-description">Please log in first to change your password.</p>
              ) : (
                <form onSubmit={changePassword} noValidate>
                  <FormField
                    id="sec-current"
                    label="Current Password"
                    className="setting-field"
                    type="password"
                    name="currentPassword"
                    placeholder="Enter current password"
                    value={security.currentPassword}
                    onChange={handleSecurityChange}
                  />

                  <FormField
                    id="sec-new"
                    label="New Password"
                    className="setting-field"
                    type="password"
                    name="newPassword"
                    placeholder="Enter new password"
                    value={security.newPassword}
                    onChange={handleSecurityChange}
                  />

                  <FormField
                    id="sec-confirm"
                    label="Confirm New Password"
                    className="setting-field"
                    type="password"
                    name="confirmNewPassword"
                    placeholder="Confirm new password"
                    value={security.confirmNewPassword}
                    onChange={handleSecurityChange}
                  />

                  <button type="submit" className="security-button">
                    Change Password
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>

      <div className="settings-doodle" aria-hidden="true">
        <span className="universe-star star-1">✦</span>
        <span className="universe-star star-2">✧</span>
        <span className="universe-star star-3">✧</span>
        <span className="universe-star star-4">✦</span>

        <div className="planet">
          <div className="planet-ring"></div>
        </div>

        <div className="orbit-dot"></div>

        <div className="doodle-book">
          <div className="book-left"></div>
          <div className="book-right"></div>
          <div className="book-line line-1"></div>
          <div className="book-line line-2"></div>
        </div>

        <div className="floating-pencil"></div>

        <span className="sparkle sparkle-1">✦</span>
        <span className="sparkle sparkle-2">✧</span>
      </div>

      {modal.show && (
        <div className="custom-modal-overlay">
          <div className={`custom-modal ${modal.type}`} role="alertdialog" aria-modal="true" aria-label={modal.type === "success" ? "Success message" : "Error message"}>
            <div className="custom-modal-header">
              <span>
                {modal.type === "success" ? "Success" : "Error"}
              </span>

              <button
                type="button"
                className="modal-close"
                aria-label="Close message"
                onClick={() =>
                  setModal({ ...modal, show: false })
                }
              >
                ×
              </button>
            </div>

            <div className="custom-modal-body">{modal.message}</div>

            <div className="custom-modal-footer">
              <button
                type="button"
                onClick={() =>
                  setModal({ ...modal, show: false })
                }
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Settings;
