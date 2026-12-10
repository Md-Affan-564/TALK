import { create } from "zustand";

export const useChatStore = create((set) => ({
  currentContact: null,
  currentConversationId: null,

  setCurrentContact: (contact) =>
    set({ currentContact: contact, currentConversationId: null }),

  setCurrentConversationId: (id) => set({ currentConversationId: id }),
}));
