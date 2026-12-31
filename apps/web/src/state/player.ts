import { create } from "zustand";

/** Global UI state only. Server data lives in TanStack Query. */
export const usePlayerSettings = create<{ theater: boolean; toggleTheater: () => void }>((set) => ({
  theater: false,
  toggleTheater: () => set((state) => ({ theater: !state.theater })),
}));
