import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  company: null,
  loadingSession: true,
  unreadCount: 0,
  registrationDraft: null,
  gstDraft: null,
  gstVerificationToken: null,
  setSession: ({ user, company }) => set({ user, company, loadingSession: false }),
  clearSession: () => set({ user: null, company: null, unreadCount: 0, loadingSession: false }),
  setLoadingSession: (loadingSession) => set({ loadingSession }),
  setUnreadCount: (unreadCount) => set({ unreadCount }),
  setRegistrationDraft: (registrationDraft) => set({ registrationDraft }),
  setGstVerification: (taxpayer, token) =>
    set({ gstDraft: taxpayer, gstVerificationToken: token }),
  clearOnboardingDrafts: () =>
    set({ registrationDraft: null, gstDraft: null, gstVerificationToken: null }),
}));
