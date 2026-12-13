import {
  isValidEmail,
  isValidPhone,
  isValidGithubUsername,
  isValidYouTubeUrl,
  validateTask,
  validateNote,
  validateVideo,
} from "../utils/validators.js";

describe("simple validators", () => {
  test("email", () => {
    expect(isValidEmail("student@college.edu")).toBe(true);
    expect(isValidEmail("student@")).toBe(false);
    expect(isValidEmail("no spaces@x.com")).toBe(false);
  });

  test("phone must be exactly 10 digits", () => {
    expect(isValidPhone("9876543210")).toBe(true);
    expect(isValidPhone("12345")).toBe(false);
    expect(isValidPhone("98765abcde")).toBe(false);
  });

  test("github username", () => {
    expect(isValidGithubUsername("octocat")).toBe(true);
    expect(isValidGithubUsername("my-name-1")).toBe(true);
    expect(isValidGithubUsername("-bad")).toBe(false);
    expect(isValidGithubUsername("bad name")).toBe(false);
    expect(isValidGithubUsername("a".repeat(40))).toBe(false);
  });

  test("youtube url", () => {
    expect(isValidYouTubeUrl("https://www.youtube.com/watch?v=abc123")).toBe(true);
    expect(isValidYouTubeUrl("https://youtu.be/abc123")).toBe(true);
    expect(isValidYouTubeUrl("https://notyoutube.com/watch?v=1")).toBe(false);
    expect(isValidYouTubeUrl("just some text")).toBe(false);
    expect(isValidYouTubeUrl("ftp://youtube.com/x")).toBe(false);
  });
});

describe("form validators", () => {
  test("validateTask", () => {
    expect(validateTask("   ").text).toMatch(/enter a task/i);
    expect(validateTask("a".repeat(121)).text).toMatch(/120/);
    expect(validateTask("Read chapter 4")).toEqual({});
  });

  test("validateNote reports every missing field", () => {
    const errors = validateNote({ title: "", subject: "", content: "" });
    expect(Object.keys(errors)).toEqual(["title", "subject", "content"]);
    expect(validateNote({ title: "T", subject: "S", content: "C" })).toEqual({});
  });

  test("validateVideo catches bad and duplicate links", () => {
    const saved = [{ url: "https://youtu.be/abc" }];
    expect(validateVideo({ title: "t", url: "hello", subject: "s" }, saved).url).toMatch(/valid/i);
    expect(validateVideo({ title: "t", url: "https://youtu.be/abc", subject: "s" }, saved).url).toMatch(/already/i);
    expect(validateVideo({ title: "t", url: "https://youtu.be/new", subject: "s" }, saved)).toEqual({});
  });
});