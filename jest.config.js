// Jest settings: run tests in a fake browser (jsdom).
module.exports = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/src/setupTests.js"],
  moduleNameMapper: {
    // CSS files are not needed in tests, so we replace them with an empty object
    "\\.(css)$": "identity-obj-proxy",
  },
  testMatch: ["<rootDir>/src/**/*.test.{js,jsx}"],
  collectCoverageFrom: [
    "src/**/*.{js,jsx}",
    "!src/main.jsx",
    "!src/setupTests.js",
    "!src/**/*.test.{js,jsx}",
  ],
};
