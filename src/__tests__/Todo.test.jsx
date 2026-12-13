import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Todo from "../pages/Todo.jsx";
import { renderWithProviders, seedStorage } from "../testUtils.jsx";

// Helper: type a task and press the Add button
async function addTask(user, text) {
  await user.type(screen.getByLabelText(/new task/i), text);
  await user.click(screen.getByRole("button", { name: /add task/i }));
}

test("shows the empty state when there are no tasks", () => {
  renderWithProviders(<Todo />);
  expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();
});

test("shows an error when the task is empty", async () => {
  const user = userEvent.setup();
  renderWithProviders(<Todo />);
  await user.click(screen.getByRole("button", { name: /add task/i }));
  expect(screen.getByRole("alert")).toHaveTextContent(/please enter a task/i);
});

test("adds a task and saves it in localStorage", async () => {
  const user = userEvent.setup();
  renderWithProviders(<Todo />);

  await addTask(user, "Revise React hooks");

  expect(screen.getByText("Revise React hooks")).toBeInTheDocument();
  expect(screen.getByText(/1 total · 1 active · 0 completed/)).toBeInTheDocument();
  expect(window.localStorage.getItem("studysphere.todos.v1")).toContain("Revise React hooks");
});

test("completes, filters and deletes a task", async () => {
  const user = userEvent.setup();
  renderWithProviders(<Todo />);
  await addTask(user, "Task one");
  await addTask(user, "Task two");

  // complete "Task one"
  await user.click(screen.getByRole("checkbox", { name: /Task one/ }));
  expect(screen.getByText(/2 total · 1 active · 1 completed/)).toBeInTheDocument();

  // "Active" filter hides the completed task
  await user.click(screen.getByRole("button", { name: "Active" }));
  expect(screen.queryByText("Task one")).not.toBeInTheDocument();
  expect(screen.getByText("Task two")).toBeInTheDocument();

  // delete "Task two"
  await user.click(screen.getByRole("button", { name: "All" }));
  await user.click(screen.getByRole("button", { name: /delete "Task two"/i }));
  expect(screen.queryByText("Task two")).not.toBeInTheDocument();
});

test("edits a task", async () => {
  const user = userEvent.setup();
  renderWithProviders(<Todo />);
  await addTask(user, "Old name");

  await user.click(screen.getByRole("button", { name: /edit "Old name"/i }));
  const input = screen.getByLabelText(/edit task text/i);
  await user.clear(input);
  await user.type(input, "New name");
  await user.click(screen.getByRole("button", { name: /save changes/i }));

  expect(screen.getByText("New name")).toBeInTheDocument();
  expect(screen.queryByText("Old name")).not.toBeInTheDocument();
});

test("searches and sorts tasks", async () => {
  const user = userEvent.setup();
  seedStorage("studysphere.todos.v1", [
    { id: "1", text: "Banana revision", category: "", completed: false, createdAt: "2026-01-01T10:00:00.000Z" },
    { id: "2", text: "Apple practice", category: "", completed: false, createdAt: "2026-01-02T10:00:00.000Z" },
  ]);
  renderWithProviders(<Todo />);

  // newest first: Apple (Jan 2) is on top
  let items = screen.getAllByRole("listitem");
  expect(within(items[0]).getByText("Apple practice")).toBeInTheDocument();

  // sort A to Z keeps Apple first, oldest puts Banana first
  await user.selectOptions(screen.getByLabelText(/sort tasks/i), "oldest");
  items = screen.getAllByRole("listitem");
  expect(within(items[0]).getByText("Banana revision")).toBeInTheDocument();

  // search
  await user.type(screen.getByLabelText(/search tasks/i), "banana");
  expect(screen.queryByText("Apple practice")).not.toBeInTheDocument();

  await user.clear(screen.getByLabelText(/search tasks/i));
  await user.type(screen.getByLabelText(/search tasks/i), "zzz");
  expect(screen.getByText(/no matching tasks/i)).toBeInTheDocument();
});
