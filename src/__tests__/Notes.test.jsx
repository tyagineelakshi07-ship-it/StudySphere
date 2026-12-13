import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Notes from "../pages/Notes.jsx";
import { renderWithProviders, seedStorage } from "../testUtils.jsx";

async function fillAndSave(user, { title, subject, content }) {
  await user.click(screen.getAllByRole("button", { name: /create note/i })[0]);
  if (title) await user.type(screen.getByLabelText(/note title/i), title);
  if (subject) await user.type(screen.getByLabelText(/^subject/i), subject);
  if (content) await user.type(screen.getByLabelText(/note content/i), content);
  await user.click(screen.getByRole("button", { name: /save note/i }));
}

test("starts empty (no fake sample notes)", () => {
  renderWithProviders(<Notes />);
  expect(screen.getByText(/no notes yet/i)).toBeInTheDocument();
});

test("shows validation errors for an empty form", async () => {
  const user = userEvent.setup();
  renderWithProviders(<Notes />);
  await fillAndSave(user, {});

  expect(screen.getByText(/please enter a title/i)).toBeInTheDocument();
  expect(screen.getByText(/please enter a subject/i)).toBeInTheDocument();
  expect(screen.getByText(/please write some note content/i)).toBeInTheDocument();
});

test("creates a note, then reads and deletes it", async () => {
  const user = userEvent.setup();
  renderWithProviders(<Notes />);
  await fillAndSave(user, { title: "Hooks", subject: "React", content: "useState keeps data" });

  // the note card is visible and saved
  expect(screen.getByRole("heading", { name: "Hooks" })).toBeInTheDocument();
  expect(window.localStorage.getItem("studysphere_notes")).toContain("useState keeps data");

  // open the note (read)
  await user.click(screen.getByLabelText("Read Hooks"));
  expect(screen.getByRole("dialog")).toBeInTheDocument();

  // delete needs a confirmation click
  await user.click(screen.getByRole("button", { name: /delete note/i }));
  await user.click(screen.getByRole("button", { name: /yes, delete/i }));
  expect(screen.queryByRole("heading", { name: "Hooks" })).not.toBeInTheDocument();
});

test("searches notes", async () => {
  const user = userEvent.setup();
  seedStorage("studysphere_notes", [
    { id: "1", title: "Java basics", subject: "Java", content: "classes", date: "2026-01-01", favorite: false },
    { id: "2", title: "SQL joins", subject: "DBMS", content: "inner join", date: "2026-01-02", favorite: false },
  ]);
  renderWithProviders(<Notes />);

  await user.type(screen.getByLabelText(/search notes/i), "sql");
  expect(screen.getByText("SQL joins")).toBeInTheDocument();
  expect(screen.queryByText("Java basics")).not.toBeInTheDocument();
});
