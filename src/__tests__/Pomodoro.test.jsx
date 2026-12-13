import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Pomodoro from "../pages/Pomodoro.jsx";
import { renderWithProviders } from "../testUtils.jsx";

// Fake timers let the test "fast forward" time without waiting
beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

function setup() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  renderWithProviders(<Pomodoro />);
  return user;
}

function passTime(seconds) {
  act(() => {
    jest.advanceTimersByTime(seconds * 1000);
  });
}

test("starts at 25:00", () => {
  setup();
  expect(screen.getByText("25:00")).toBeInTheDocument();
});

test("counts down, pauses, resumes and resets", async () => {
  const user = setup();

  await user.click(screen.getByRole("button", { name: "START" }));
  passTime(10);
  expect(screen.getByText("24:50")).toBeInTheDocument();

  // Pause: time stops
  await user.click(screen.getByRole("button", { name: "PAUSE" }));
  passTime(30);
  expect(screen.getByText("24:50")).toBeInTheDocument();

  // Resume: time continues from 24:50
  await user.click(screen.getByRole("button", { name: "RESUME" }));
  passTime(10);
  expect(screen.getByText("24:40")).toBeInTheDocument();

  // Reset: back to the full time
  await user.click(screen.getByRole("button", { name: /reset timer/i }));
  expect(screen.getByText("25:00")).toBeInTheDocument();
});

test("changing the duration and mode updates the clock", async () => {
  const user = setup();
  await user.click(screen.getByRole("button", { name: /45 min/i }));
  expect(screen.getByText("45:00")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: /short break/i }));
  expect(screen.getByText("05:00")).toBeInTheDocument();
});

test("finishing a focus session shows a message and saves the session", async () => {
  const user = setup();
  await user.click(screen.getByRole("button", { name: "START" }));
  passTime(25 * 60 + 1);

  expect(screen.getByText(/focus complete/i)).toBeInTheDocument();
  expect(screen.getByText("00:00")).toBeInTheDocument();

  const saved = JSON.parse(window.localStorage.getItem("studysphere.focusSessions.v1"));
  expect(saved).toHaveLength(1);
  expect(saved[0].minutes).toBe(25);

  // The "FOCUS TODAY" stat now shows the saved 25 minutes
  const todayBox = screen.getByText("FOCUS TODAY").parentElement;
  expect(todayBox).toHaveTextContent("25 MIN");
});

test("a finished break does NOT count as study time", async () => {
  const user = setup();
  await user.click(screen.getByRole("button", { name: /short break/i }));
  await user.click(screen.getByRole("button", { name: "START" }));
  passTime(5 * 60 + 1);

  expect(screen.getByText(/break complete/i)).toBeInTheDocument();
  expect(JSON.parse(window.localStorage.getItem("studysphere.focusSessions.v1"))).toEqual([]);
});
