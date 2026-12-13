import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useLocalStorage } from "../hooks/useLocalStorage.js";

// A tiny component that uses the hook, so we can test it like a user would
function Counter() {
  const [count, setCount] = useLocalStorage("test-count", 0);
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;
}

test("uses the start value when nothing is saved", () => {
  render(<Counter />);
  expect(screen.getByRole("button")).toHaveTextContent("Count: 0");
});

test("loads a saved value and saves new values", async () => {
  window.localStorage.setItem("test-count", "5");
  const user = userEvent.setup();
  render(<Counter />);
  expect(screen.getByRole("button")).toHaveTextContent("Count: 5");

  await user.click(screen.getByRole("button"));
  expect(window.localStorage.getItem("test-count")).toBe("6");
});

test("broken JSON in storage falls back to the start value (no crash)", () => {
  window.localStorage.setItem("test-count", "{not json");
  render(<Counter />);
  expect(screen.getByRole("button")).toHaveTextContent("Count: 0");
});

test("updates when another tab changes the same key", () => {
  render(<Counter />);

  act(() => {
    window.localStorage.setItem("test-count", "42");
    window.dispatchEvent(new StorageEvent("storage", { key: "test-count" }));
  });

  expect(screen.getByRole("button")).toHaveTextContent("Count: 42");
});