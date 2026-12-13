import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "../pages/Home.jsx";
import Performance from "../pages/Performance.jsx";
import { renderWithProviders, seedStorage } from "../testUtils.jsx";
import { createAppStore } from "../redux/store.js";

const today = new Date().toISOString();

// A small set of REAL-looking saved data (test only)
function seedActivity() {
  seedStorage("studysphere.todos.v1", [
    { id: "1", text: "Finish chapter", category: "", completed: true, createdAt: today },
    { id: "2", text: "Practice SQL", category: "", completed: false, createdAt: today },
  ]);
  seedStorage("studysphere_notes", [
    { id: "n1", title: "Joins", subject: "DBMS", content: "x", date: "2026-12-01", updatedAt: today, favorite: false },
  ]);
  seedStorage("studysphere.focusSessions.v1", [
    { id: "f1", minutes: 25, date: today },
    { id: "f2", minutes: 30, date: today },
  ]);
  seedStorage("studysphere.quizAttempts.v1", [
    { id: "q1", topic: "React", difficulty: "Easy", total: 5, correct: 4, percentage: 80, completedAt: today },
    { id: "q2", topic: "SQL", difficulty: "Easy", total: 5, correct: 3, percentage: 60, completedAt: today },
  ]);
}

describe("Home dashboard", () => {
  test("shows zeros and helpful messages when there is no data", () => {
    renderWithProviders(<Home />);
    expect(screen.getByText(/no focus time yet today/i)).toBeInTheDocument();
    expect(screen.getByText(/no pending tasks/i)).toBeInTheDocument();
    expect(screen.getByText("Student")).toBeInTheDocument();
  });

  test("shows numbers calculated from saved data", () => {
    seedActivity();
    seedStorage("studyLoggedIn", { name: "Asha Rao", email: "a@b.com", phone: "1234567890" });
    renderWithProviders(<Home />);

    expect(screen.getByText("Asha")).toBeInTheDocument(); // first name of the logged-in user
    expect(screen.getByText("55m / 1h 0m")).toBeInTheDocument(); // 25 + 30 minutes of 60-minute goal
    expect(screen.getByText("1/2")).toBeInTheDocument(); // tasks done
    expect(screen.getByText("70%")).toBeInTheDocument(); // quiz average (80 + 60) / 2
    expect(screen.getByText("Practice SQL")).toBeInTheDocument(); // "up next"
  });

  test("videos from Redux are counted", () => {
    const store = createAppStore({
      videos: { videos: [{ id: 1, title: "a", url: "u", subject: "s", completed: true }, { id: 2, title: "b", url: "u2", subject: "s", completed: false }] },
    });
    renderWithProviders(<Home />, { store });
    expect(screen.getByText("Videos watched").parentElement).toHaveTextContent("1/2");
  });
});

describe("Performance page", () => {
  test("shows empty states without data", () => {
    renderWithProviders(<Performance />);
    expect(screen.getByText(/no quiz results yet/i)).toBeInTheDocument();
    expect(screen.getByText(/nothing here yet/i)).toBeInTheDocument();
    expect(screen.getByText(/no focus sessions in this period/i)).toBeInTheDocument();
  });

  test("calculates statistics from saved activity", () => {
    seedActivity();
    renderWithProviders(<Performance />);

    const quizCard = screen.getByText("Quiz average").closest(".performance-stat-card");
    expect(within(quizCard).getByText("70%")).toBeInTheDocument();

    const focusCard = screen.getByText("Focus time").closest(".performance-stat-card");
    expect(within(focusCard).getByText("55m")).toBeInTheDocument();

    // topic list and activity list
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("SQL")).toBeInTheDocument();
    expect(screen.getByText(/note saved: joins/i)).toBeInTheDocument();
    expect(screen.getAllByText(/focus session completed/i).length).toBe(2);
  });

  test("the period select switches the chart to 14 days", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Performance />);

    expect(document.querySelectorAll(".chart-bar-column")).toHaveLength(7);
    await user.selectOptions(screen.getByLabelText(/select chart time period/i), "Last 14 days");
    expect(document.querySelectorAll(".chart-bar-column")).toHaveLength(14);
  });
});
