// Sound and desktop notification helpers for the Pomodoro timer.

// Plays a short bell sound using the browser's Web Audio API
export function playBell() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audioContext = new AudioContextClass();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 1);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.onended = () => audioContext.close();
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 1);
  } catch {
    console.warn("Bell sound could not play.");
  }
}

// Shows a desktop notification (only if the user allowed it)
export function showDesktopNotification(title, body) {
  if (typeof Notification === "undefined") return;
  if (Notification.permission !== "granted") return;
  new Notification(title, { body });
}

// Asks the browser for permission. Returns true when allowed.
export async function askNotificationPermission() {
  if (typeof Notification === "undefined") return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const answer = await Notification.requestPermission();
  return answer === "granted";
}
