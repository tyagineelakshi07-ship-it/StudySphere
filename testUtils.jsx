// Helper used by the component tests.
// It wraps a component in the same providers the real app uses
// (Redux, Context, Router), so the component works like in the browser.
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import StudyProvider from "./context/StudyProvider.jsx";
import TimerProvider from "./context/TimerProvider.jsx";
import { createAppStore } from "./redux/store.js";

export function renderWithProviders(ui, { route = "/", store = createAppStore() } = {}) {
  const result = render(
    <Provider store={store}>
      <StudyProvider>
        <TimerProvider>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </TimerProvider>
      </StudyProvider>
    </Provider>
  );
  return { ...result, store };
}

// Puts data in localStorage BEFORE the component is rendered
export function seedStorage(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

// Creates a fake fetch() answer. Usage: global.fetch = jest.fn().mockResolvedValue(fakeResponse(200, {...}))
export function fakeResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}
