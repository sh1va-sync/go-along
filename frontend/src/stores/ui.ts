import { create } from 'zustand';

type UiState = {
  compactMode: boolean;
  setCompactMode: (value: boolean) => void;
};

export const useUiStore = create<UiState>((set) => ({
  compactMode: false,
  setCompactMode: (compactMode) => set({ compactMode }),
}));
