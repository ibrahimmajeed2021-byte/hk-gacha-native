export const FEEDBACK_KEY = "hkGacha.feedback.v1";
export const FEEDBACK_EVENT = "hkGacha:feedbackChanged";
export const PACK_STATE_EVENT = "hkGacha:packStateChanged";
export const DEFAULT_FEEDBACK = Object.freeze({ notifications:"off", haptics:false });
export const NOTIFICATION_MODES = ["off","each","full"];

export function normalizeFeedback(value) {
  return {
    notifications: NOTIFICATION_MODES.includes(value?.notifications) ? value.notifications : "off",
    haptics: value?.haptics === true,
  };
}
export function readFeedback() {
  try { return normalizeFeedback(JSON.parse(localStorage.getItem(FEEDBACK_KEY))); }
  catch { return {...DEFAULT_FEEDBACK}; }
}
export function saveFeedback(patch) {
  const next=normalizeFeedback({...readFeedback(),...patch});
  localStorage.setItem(FEEDBACK_KEY,JSON.stringify(next));
  window.dispatchEvent(new Event(FEEDBACK_EVENT));
  return next;
}
