// Project-wide constants in one place.
export const CONTACT_EMAIL = "studysphere.studybuddy@gmail.com";
export const CONTACT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

export const FOCUS_OPTIONS = [25, 30, 45]; // focus session lengths (minutes)
export const SHORT_BREAK_MINUTES = 5;
export const LONG_BREAK_MINUTES = 15;

// Starting values for the Settings page
export const DEFAULT_SETTINGS = {
  defaultFocusMinutes: 25,
  dailyGoalMinutes: 60,
  soundOn: true,
  notificationsOn: false,
};
