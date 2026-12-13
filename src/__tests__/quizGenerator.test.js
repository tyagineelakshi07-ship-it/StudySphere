import { generateQuizFromText, MIN_CHARS } from "../utils/quizGenerator.js";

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

test("the sample notes are long enough to make a quiz", () => {
  expect(NOTES.trim().length).toBeGreaterThan(MIN_CHARS);
});

test("generates the requested number of MCQ questions with exactly one correct option", () => {
  // The function returns an object: { questions, notes }
  const { questions: quiz } = generateQuizFromText(NOTES, { count: 5, difficulty: "Medium", type: "MCQ" });
  expect(quiz.length).toBeGreaterThan(0);
  expect(quiz.length).toBeLessThanOrEqual(5);

  quiz.forEach((question) => {
    expect(question.options.length).toBeGreaterThanOrEqual(2);
    expect(question.options.filter((option) => option.correct)).toHaveLength(1);
  });
});

test("True/False questions have a True and a False option", () => {
  const { questions: quiz } = generateQuizFromText(NOTES, { count: 3, type: "True/False" });
  expect(quiz.length).toBeGreaterThan(0);
  quiz.forEach((question) => {
    const labels = question.options.map((option) => option.text);
    expect(labels).toEqual(expect.arrayContaining(["True", "False"]));
  });
});

test("asking for more questions than the notes support adds an explanation note", () => {
  const { questions, notes } = generateQuizFromText(NOTES, { count: 50, type: "MCQ" });
  expect(questions.length).toBeLessThan(50);
  expect(notes.length).toBeGreaterThan(0);
});
