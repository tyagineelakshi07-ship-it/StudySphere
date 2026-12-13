import { useEffect, useRef, useState } from "react";

// Reads a saved value from localStorage. If anything goes wrong
// (nothing saved, broken JSON, wrong type) we use the starting value instead.
function readFromStorage(key, startValue) {
  try {
    const saved = window.localStorage.getItem(key);
    if (saved === null) return startValue;

    const parsed = JSON.parse(saved);

    // A list must stay a list
    if (Array.isArray(startValue)) {
      return Array.isArray(parsed) ? parsed : startValue;
    }
    // An object is merged with the defaults, so new settings get default values
    if (startValue && typeof startValue === "object") {
      return parsed && typeof parsed === "object" ? { ...startValue, ...parsed } : startValue;
    }
    return parsed;
  } catch {
    return startValue;
  }
}

// Works like useState, but the value is also saved in the browser.
// Usage:  const [notes, setNotes] = useLocalStorage("my-notes", []);
export function useLocalStorage(key, startValue) {
  const [value, setValue] = useState(() => readFromStorage(key, startValue));

  // Remember the starting value without making the effect below re-run
  const startValueRef = useRef(startValue);

  // If the SAME data is changed in another browser tab, the browser sends a
  // "storage" event. We listen for it so both tabs always show the same data.
  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key === key) {
        setValue(readFromStorage(key, startValueRef.current));
      }
    }
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [key]);

  // Save every time the value changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      console.warn(`Could not save "${key}" (browser storage may be blocked).`);
    }
  }, [key, value]);

  return [value, setValue];
}
