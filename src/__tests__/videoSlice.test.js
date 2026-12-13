import reducer, { addVideo, toggleVideo, editVideo, deleteVideo, clearVideos } from "../slices/videoSlice.js";

const empty = { videos: [] };

test("starts with no videos (no fake data)", () => {
  expect(reducer(undefined, { type: "unknown" })).toEqual(empty);
});

test("addVideo adds a video that is not completed", () => {
  const state = reducer(empty, addVideo({ title: "Hooks", url: "https://youtu.be/x", subject: "React" }));
  expect(state.videos).toHaveLength(1);
  expect(state.videos[0]).toMatchObject({ title: "Hooks", subject: "React", completed: false });
});

test("toggleVideo flips completed", () => {
  const start = { videos: [{ id: 1, title: "a", completed: false }] };
  const once = reducer(start, toggleVideo(1));
  expect(once.videos[0].completed).toBe(true);
  expect(reducer(once, toggleVideo(1)).videos[0].completed).toBe(false);
});

test("editVideo updates the selected video's details", () => {
  const start = { videos: [{ id: 1, title: "Old title", url: "https://youtu.be/x", subject: "React", completed: true }] };
  const updated = reducer(start, editVideo({ id: 1, changes: { title: "New title", subject: "Java" } }));
  expect(updated.videos[0]).toMatchObject({
    id: 1,
    title: "New title",
    subject: "Java",
    completed: true,
  });
});

test("deleteVideo and clearVideos remove videos", () => {
  const start = { videos: [{ id: 1 }, { id: 2 }] };
  expect(reducer(start, deleteVideo(1)).videos).toEqual([{ id: 2 }]);
  expect(reducer(start, clearVideos()).videos).toEqual([]);
});