import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import QuizGenerator from "../pages/QuizGenerator.jsx";
import { renderWithProviders } from "../testUtils.jsx";

const NOTES = `
React is a JavaScript library used to build user interfaces for web applications.
A component is a reusable piece of the user interface that returns JSX markup.
Props are inputs that a parent component passes down to its child components.
State is data that belongs to a component and changes while the application runs.
The useState hook lets a functional component remember a value between renders.
The useEffect hook runs side effects such as fetching data after the component renders.
React Router lets a single page application show different pages for different URLs.
Context provides a way to share data between many components without passing props.
Redux Toolkit keeps shared application state inside one central store for the whole app.
Controlled forms keep the value of every input field inside the React component state.
`;

test("asks for more material when the text is too short", async () => {
  const user = userEvent.setup();
  renderWithProviders(<QuizGenerator />);

  await user.type(screen.getByLabelText(/your study material/i), "Too short.");
  await user.click(screen.getByRole("button", { name: /generate my quiz/i }));

  // the message appears inline and in a small toast, so we accept one or more
  expect((await screen.findAllByText(/at least 120 characters/i)).length).toBeGreaterThan(0);
});

test("generates a quiz, scores it and saves the result for the Performance page", async () => {
  const user = userEvent.setup();
  renderWithProviders(<QuizGenerator />);

  // paste() is faster than typing 800 characters one by one
  await user.click(screen.getByLabelText(/your study material/i));
  await user.paste(NOTES);
  await user.click(screen.getByRole("button", { name: /generate my quiz/i }));

  await user.click(await screen.findByRole("button", { name: /start quiz/i }, { timeout: 3000 }));

  // Answer every question with the first option, then go to the end
  let guard = 0;
  while (!screen.queryByRole("button", { name: /submit quiz/i }) && guard < 60) {
    await user.click(screen.getAllByRole("radio")[0]);
    await user.click(screen.getByRole("button", { name: /next/i }));
    guard += 1;
  }
  await user.click(screen.getAllByRole("radio")[0]);
  await user.click(screen.getByRole("button", { name: /submit quiz/i }));

  // The result card shows "x / y"
  expect(await screen.findByRole("button", { name: /retake quiz/i })).toBeInTheDocument();
  expect(document.querySelector(".quiz-score")).toHaveTextContent(/\d+ \/ \d+/);
  expect(screen.getByRole("button", { name: /retake quiz/i })).toBeInTheDocument();

  const saved = JSON.parse(window.localStorage.getItem("studysphere.quizAttempts.v1"));
  expect(saved).toHaveLength(1);
  expect(saved[0].percentage).toBeGreaterThanOrEqual(0);
  expect(saved[0].percentage).toBeLessThanOrEqual(100);
});
