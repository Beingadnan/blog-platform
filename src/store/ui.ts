import { create } from "zustand";

type UIState = {
  showDrafts: boolean;
  toggleDrafts: () => void;
};

export const useUI = create<UIState>((set) => ({
  showDrafts: true,
  toggleDrafts: () => set((s) => ({ showDrafts: !s.showDrafts })),
}));