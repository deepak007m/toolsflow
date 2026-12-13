export type FeedbackType = "country" | "bug" | "idea" | "other";
export interface FeedbackOpenDetail { type?: FeedbackType; country?: string }
export const FEEDBACK_EVENT = "toolsflow:open-feedback";
/** Open the in-site feedback modal from anywhere — no redirect, no account. */
export const openFeedback = (detail: FeedbackOpenDetail = {}) => {
  (window as unknown as { __tfPendingFeedback?: FeedbackOpenDetail }).__tfPendingFeedback = detail;
  window.dispatchEvent(new CustomEvent<FeedbackOpenDetail>(FEEDBACK_EVENT, { detail }));
};
