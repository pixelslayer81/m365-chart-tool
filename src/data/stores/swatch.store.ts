import { create } from 'zustand';

interface SwatchState {
  savedColors: string[];
  addColor: (color: string) => void;
  removeColor: (color: string) => void;
}

export const useSwatchStore = create<SwatchState>((set) => ({
  savedColors: [],
  addColor: (color) =>
    set((s) => {
      const upper = color.toUpperCase();
      if (s.savedColors.includes(upper)) return s;
      return { savedColors: [...s.savedColors, upper] };
    }),
  removeColor: (color) =>
    set((s) => ({
      savedColors: s.savedColors.filter((c) => c !== color.toUpperCase()),
    })),
}));
