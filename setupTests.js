// This file runs before every test file.
// It adds helpful matchers like toBeInTheDocument() and toHaveValue().
import "@testing-library/jest-dom";

// jsdom does not have these browser features, so we add simple versions.
import { TextEncoder, TextDecoder } from "node:util";
import { webcrypto } from "node:crypto";

globalThis.TextEncoder = TextEncoder;
globalThis.TextDecoder = TextDecoder;
if (!globalThis.crypto || !globalThis.crypto.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto });
}

// Every test starts with an empty localStorage
beforeEach(() => {
  window.localStorage.clear();
});
