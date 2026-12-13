// Small, simple validation helpers.
// Every function returns true/false, or an object of error messages.
// They are plain functions (no React), so they are easy to test.

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

// Phone number must be exactly 10 digits
export function isValidPhone(phone) {
  return /^[0-9]{10}$/.test(phone.trim());
}

// A GitHub username has letters, numbers and single hyphens (max 39 characters)
export function isValidGithubUsername(username) {
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(username.trim());
}

// Accepts youtube.com, www.youtube.com, m.youtube.com and youtu.be links
export function isValidYouTubeUrl(value) {
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase();
    const isYouTubeHost =
      host === "youtube.com" || host.endsWith(".youtube.com") || host === "youtu.be";
    const isWebLink = url.protocol === "https:" || url.protocol === "http:";
    return isYouTubeHost && isWebLink;
  } catch {
    // new URL() throws an error when the text is not a link at all
    return false;
  }
}

// ----- Form validators: return an object like { title: "message" } -----
// An empty object means "no errors".

export function validateTask(text) {
  const errors = {};
  if (!text.trim()) errors.text = "Please enter a task before adding.";
  else if (text.trim().length > 120) errors.text = "Task must be 120 characters or less.";
  return errors;
}

export function validateNote({ title, subject, content }) {
  const errors = {};
  if (!title.trim()) errors.title = "Please enter a title.";
  else if (title.trim().length > 80) errors.title = "Title must be 80 characters or less.";

  if (!subject.trim()) errors.subject = "Please enter a subject.";
  else if (subject.trim().length > 40) errors.subject = "Subject must be 40 characters or less.";

  if (!content.trim()) errors.content = "Please write some note content.";
  return errors;
}

export function validateVideo({ title, url, subject }, existingVideos = []) {
  const errors = {};
  if (!title.trim()) errors.title = "Please enter a video title.";
  if (!subject.trim()) errors.subject = "Please enter a subject.";

  if (!url.trim()) {
    errors.url = "Please paste a YouTube link.";
  } else if (!isValidYouTubeUrl(url)) {
    errors.url = "Please enter a valid YouTube link.";
  } else if (existingVideos.some((video) => video.url === url.trim())) {
    errors.url = "This video is already saved.";
  }
  return errors;
}
