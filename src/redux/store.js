import { configureStore } from "@reduxjs/toolkit";
import videoReducer from "../slices/videoSlice.js";

const STORAGE_KEY = "studySphereVideos";

// Load previously saved videos from the browser (if any)
function loadSavedVideos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.videos)) {
      return saved;
    }
  } catch {
    console.warn("Saved videos could not be loaded.");
  }
  return undefined; // undefined = use the reducer's starting state
}

// Using a function lets tests create a fresh store every time
export function createAppStore(preloadedState) {
  return configureStore({
    reducer: { videos: videoReducer },
    preloadedState,
  });
}

export const store = createAppStore(loadSavedVideos());

// Save videos whenever Redux state changes
store.subscribe(() => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store.getState().videos));
  } catch {
    console.warn("Videos could not be saved.");
  }
});
