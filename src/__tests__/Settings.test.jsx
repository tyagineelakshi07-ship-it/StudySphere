import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Settings from "../pages/Settings.jsx";
import { renderWithProviders, seedStorage } from "../testUtils.jsx";

async function signUp(user) {
  await user.click(screen.getByRole("button", { name: "Sign Up" }));
  await user.type(screen.getByLabelText("Full Name"), "Asha Rao");
  await user.type(screen.getByLabelText("Email Address"), "asha@college.edu");
  await user.type(screen.getByLabelText("Phone Number"), "9876543210");
  await user.type(screen.getByLabelText("Password"), "password123");
  await user.type(screen.getByLabelText("Confirm Password"), "password123");
  await user.click(screen.getByRole("button", { name: "Create Account" }));
}

async function logIn(user) {
  await user.type(screen.getByLabelText("Email Address"), "asha@college.edu");
  await user.type(screen.getByLabelText("Phone Number"), "9876543210");
  await user.type(screen.getByLabelText("Password"), "password123");
  await user.click(screen.getByRole("button", { name: "Login" }));
}

test("rejects an invalid phone number", async () => {
  const user = userEvent.setup();
  renderWithProviders(<Settings />);
  await user.click(screen.getByRole("button", { name: "Sign Up" }));
  await user.type(screen.getByLabelText("Full Name"), "Asha");
  await user.type(screen.getByLabelText("Email Address"), "asha@college.edu");
  await user.type(screen.getByLabelText("Phone Number"), "123");
  await user.type(screen.getByLabelText("Password"), "password123");
  await user.type(screen.getByLabelText("Confirm Password"), "password123");
  await user.click(screen.getByRole("button", { name: "Create Account" }));

  expect(await screen.findByText(/valid 10-digit phone/i)).toBeInTheDocument();
});

test("sign up stores a HASHED password, then login works", async () => {
  const user = userEvent.setup();
  renderWithProviders(<Settings />);

  await signUp(user);
  expect(await screen.findByText(/account created successfully/i)).toBeInTheDocument();

  const saved = JSON.parse(window.localStorage.getItem("studyUsers"));
  expect(saved[0].password).toMatch(/^[0-9a-f]{64}$/); // not the plain text password

  await user.click(screen.getByRole("button", { name: "OK" }));
  await logIn(user);
  expect(await screen.findByText(/login successful/i)).toBeInTheDocument();

  // The logged-in user is saved WITHOUT the password
  const loggedIn = JSON.parse(window.localStorage.getItem("studyLoggedIn"));
  expect(loggedIn.name).toBe("Asha Rao");
  expect(loggedIn.password).toBeUndefined();
});

test("a wrong password is rejected", async () => {
  const user = userEvent.setup();
  renderWithProviders(<Settings />);
  await signUp(user);
  await user.click(await screen.findByRole("button", { name: "OK" }));

  await user.type(screen.getByLabelText("Email Address"), "asha@college.edu");
  await user.type(screen.getByLabelText("Phone Number"), "9876543210");
  await user.type(screen.getByLabelText("Password"), "wrong-password");
  await user.click(screen.getByRole("button", { name: "Login" }));

  expect(await screen.findByText(/incorrect email, phone number or password/i)).toBeInTheDocument();
});

test("preferences are validated and saved", async () => {
  const user = userEvent.setup();
  renderWithProviders(<Settings />);
  await user.click(screen.getByRole("button", { name: "Preferences" }));

  const goal = screen.getByLabelText(/daily focus goal/i);
  await user.clear(goal);
  await user.type(goal, "5");
  await user.click(screen.getByRole("button", { name: /save preferences/i }));
  expect(screen.getByText(/between 10 and 600/i)).toBeInTheDocument();

  await user.clear(goal);
  await user.type(goal, "90");
  await user.click(screen.getByRole("button", { name: /save preferences/i }));

  const saved = JSON.parse(window.localStorage.getItem("studysphere.settings.v1"));
  expect(saved.dailyGoalMinutes).toBe(90);
});

test("reset all data clears tasks, notes and videos after a confirmation", async () => {
  const user = userEvent.setup();
  seedStorage("studysphere.todos.v1", [{ id: "1", text: "x", category: "", completed: false, createdAt: "2026-01-01" }]);
  seedStorage("studysphere_notes", [{ id: "1", title: "t", subject: "s", content: "c", date: "2026-01-01" }]);
  const { store } = renderWithProviders(<Settings />);

  await user.click(screen.getByRole("button", { name: "Preferences" }));
  await user.click(screen.getByRole("button", { name: /reset all data/i }));
  await user.click(screen.getByRole("button", { name: /yes, delete everything/i }));

  expect(JSON.parse(window.localStorage.getItem("studysphere.todos.v1"))).toEqual([]);
  expect(JSON.parse(window.localStorage.getItem("studysphere_notes"))).toEqual([]);
  expect(store.getState().videos.videos).toEqual([]);
});
