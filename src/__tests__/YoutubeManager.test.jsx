import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import YouTubeManager from "../pages/YoutubeManager.jsx";
import { renderWithProviders } from "../testUtils.jsx";

async function fillForm(user, { title = "", url = "", subject = "" }) {
  if (title) await user.type(screen.getByLabelText(/video title/i), title);
  if (url) await user.type(screen.getByLabelText(/youtube video link/i), url);
  if (subject) await user.type(screen.getByLabelText(/^subject/i), subject);
  await user.click(screen.getByRole("button", { name: /save video/i }));
}

test("starts with an empty list", () => {
  renderWithProviders(<YouTubeManager />);
  expect(screen.getByText(/no videos saved yet/i)).toBeInTheDocument();
});

test("rejects a link that is not a YouTube link", async () => {
  const user = userEvent.setup();
  const { store } = renderWithProviders(<YouTubeManager />);
  await fillForm(user, { title: "Intro", url: "https://example.com/video", subject: "Math" });

  expect(screen.getByText(/valid youtube link/i)).toBeInTheDocument();
  expect(store.getState().videos.videos).toHaveLength(0);
});

test("adds a video to the Redux store and shows it", async () => {
  const user = userEvent.setup();
  const { store } = renderWithProviders(<YouTubeManager />);
  await fillForm(user, { title: "React Hooks", url: "https://youtu.be/abc123", subject: "React" });

  expect(store.getState().videos.videos).toHaveLength(1);
  expect(screen.getByRole("heading", { name: "React Hooks" })).toBeInTheDocument();
  expect(screen.getByText(/completed: 0 \/ 1 videos/i)).toBeInTheDocument();
});

test("blocks a duplicate link", async () => {
  const user = userEvent.setup();
  renderWithProviders(<YouTubeManager />);
  await fillForm(user, { title: "A", url: "https://youtu.be/same", subject: "S" });
  await fillForm(user, { title: "B", url: "https://youtu.be/same", subject: "S" });

  expect(screen.getByText(/already saved/i)).toBeInTheDocument();
});

test("marks a video completed, searches and deletes it", async () => {
  const user = userEvent.setup();
  const { store } = renderWithProviders(<YouTubeManager />);
  await fillForm(user, { title: "Graphs", url: "https://youtu.be/g1", subject: "DSA" });
  await fillForm(user, { title: "Joins", url: "https://youtu.be/j1", subject: "DBMS" });

  await user.click(screen.getAllByRole("button", { name: /not watched/i })[0]);
  expect(store.getState().videos.videos.some((video) => video.completed)).toBe(true);

  await user.type(screen.getByLabelText(/search study videos/i), "joins");
  expect(screen.queryByRole("heading", { name: "Graphs" })).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: /delete joins/i }));
  expect(store.getState().videos.videos).toHaveLength(1);
});


test("edits a saved video and keeps its completed status", async () => {
  const user = userEvent.setup();
  const { store } = renderWithProviders(<YouTubeManager />);
  await fillForm(user, { title: "Old title", url: "https://youtu.be/edit1", subject: "React" });

  await user.click(screen.getByRole("button", { name: /edit old title/i }));
  const titleInput = screen.getByLabelText(/video title/i);
  await user.clear(titleInput);
  await user.type(titleInput, "Updated title");
  await user.click(screen.getByRole("button", { name: /update video/i }));

  expect(screen.getByRole("heading", { name: "Updated title" })).toBeInTheDocument();
  expect(store.getState().videos.videos[0].title).toBe("Updated title");
  expect(screen.getByRole("status")).toHaveTextContent(/updated successfully/i);
});
