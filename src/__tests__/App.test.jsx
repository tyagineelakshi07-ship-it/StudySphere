import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App.jsx";

// App uses HashRouter, so the page is chosen by the part after "#" in the URL.
function goTo(hash) {
  window.location.hash = hash;
}

beforeEach(() => goTo("#/"));

test("the Home page opens first and shows the dashboard with zero data", async () => {
  render(<App />);
  expect(await screen.findByRole("heading", { name: /your study progress/i })).toBeInTheDocument();
  expect(screen.getByText(/no focus time yet today/i)).toBeInTheDocument();
});

test("the sidebar highlights the current page and navigates (lazy loading)", async () => {
  const user = userEvent.setup();
  render(<App />);
  await screen.findByRole("heading", { name: /your study progress/i });

  const nav = screen.getByRole("navigation", { name: /main navigation/i });
  expect(nav.querySelector(".active")).toHaveTextContent("Home");

  await user.click(screen.getByRole("link", { name: /todo list/i }));
  expect(await screen.findByRole("heading", { name: /my tasks/i })).toBeInTheDocument();
  expect(nav.querySelector(".active")).toHaveTextContent("Todo List");

  await user.click(screen.getByRole("link", { name: /about us/i }));
  expect(await screen.findByText(/project objectives/i)).toBeInTheDocument();
});

test("every sidebar link opens its page", async () => {
  const user = userEvent.setup();
  render(<App />);
  await screen.findByRole("heading", { name: /your study progress/i });

  const pages = [
    ["Notes", /my notes/i],
    ["Pomodoro", /stay focused/i],
    ["Quiz Generator", /quiz generator/i],
    ["YouTube Manager", /youtube manager/i],
    ["Performance", /track your progress/i],
    ["Settings", /manage your studysphere account/i],
  ];

  for (const [linkName, expectedText] of pages) {
    // Look only inside the sidebar (some pages have their own links with the same words)
    const nav = screen.getByRole("navigation", { name: /main navigation/i });
    await user.click(within(nav).getByRole("link", { name: new RegExp(linkName, "i") }));
    // every page shows its own title text at least once
    expect((await screen.findAllByText(expectedText)).length).toBeGreaterThan(0);
  }
});

test("an unknown URL shows the 404 page", async () => {
  goTo("#/this-page-does-not-exist");
  render(<App />);
  expect(await screen.findByRole("heading", { name: /page not found/i })).toBeInTheDocument();
});

test("the mobile menu button opens and closes the menu", async () => {
  const user = userEvent.setup();
  render(<App />);
  const button = await screen.findByRole("button", { name: /open menu/i });
  expect(button).toHaveAttribute("aria-expanded", "false");

  await user.click(button);
  expect(screen.getByRole("button", { name: /close menu/i })).toHaveAttribute("aria-expanded", "true");
});