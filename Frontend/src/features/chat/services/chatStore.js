import { create } from "zustand";

export const useChatStore = create((set) => ({
  currentContact: null,

  setCurrentContact: (contact) => set({ currentContact: contact }),
}));
