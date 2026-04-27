import { create } from 'zustand';

type ActivePanel = 'data' | 'chart' | 'style' | 'summary' | 'export' | 'builder';

interface UiState {
  activePanel: ActivePanel;
  sidebarOpen: boolean;
  zoom: number;
  panX: number;
  panY: number;
  canvasWidth: number;
  canvasHeight: number;
  snapToGrid: boolean;
  gridSize: number;
  showGrid: boolean;
  showGuides: boolean;
  horizontalGuides: number[];
  verticalGuides: number[];
  draggingGuide: { axis: 'h' | 'v'; index: number } | null;
}

interface UiActions {
  setActivePanel: (panel: ActivePanel) => void;
  toggleSidebar: () => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  resetView: () => void;
  setCanvasSize: (width: number, height: number) => void;
  toggleSnapToGrid: () => void;
  toggleGrid: () => void;
  toggleGuides: () => void;
  addHorizontalGuide: (y: number) => void;
  addVerticalGuide: (x: number) => void;
  updateHorizontalGuide: (index: number, y: number) => void;
  updateVerticalGuide: (index: number, x: number) => void;
  removeHorizontalGuide: (index: number) => void;
  removeVerticalGuide: (index: number) => void;
  setDraggingGuide: (guide: { axis: 'h' | 'v'; index: number } | null) => void;
  clearAllGuides: () => void;
}

type UiStore = UiState & UiActions;

export const useUiStore = create<UiStore>((set) => ({
  activePanel: 'builder',
  sidebarOpen: true,
  zoom: 1,
  panX: 0,
  panY: 0,
  canvasWidth: 1125,
  canvasHeight: 1125,
  snapToGrid: true,
  gridSize: 10,
  showGrid: true,
  showGuides: false,
  horizontalGuides: [],
  verticalGuides: [],
  draggingGuide: null,

  setActivePanel: (panel) => set({ activePanel: panel }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setZoom: (zoom) => set({ zoom: Math.max(0.25, Math.min(2, zoom)) }),
  setPan: (panX, panY) => set({ panX, panY }),
  resetView: () => set({ zoom: 1, panX: 0, panY: 0 }),
  setCanvasSize: (canvasWidth, canvasHeight) => set({ canvasWidth, canvasHeight }),
  toggleSnapToGrid: () => set((s) => ({ snapToGrid: !s.snapToGrid })),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  toggleGuides: () => set((s) => ({ showGuides: !s.showGuides })),
  addHorizontalGuide: (y) => set((s) => ({ horizontalGuides: [...s.horizontalGuides, y] })),
  addVerticalGuide: (x) => set((s) => ({ verticalGuides: [...s.verticalGuides, x] })),
  updateHorizontalGuide: (index, y) =>
    set((s) => ({ horizontalGuides: s.horizontalGuides.map((v, i) => (i === index ? y : v)) })),
  updateVerticalGuide: (index, x) =>
    set((s) => ({ verticalGuides: s.verticalGuides.map((v, i) => (i === index ? x : v)) })),
  removeHorizontalGuide: (index) =>
    set((s) => ({ horizontalGuides: s.horizontalGuides.filter((_, i) => i !== index) })),
  removeVerticalGuide: (index) =>
    set((s) => ({ verticalGuides: s.verticalGuides.filter((_, i) => i !== index) })),
  setDraggingGuide: (guide) => set({ draggingGuide: guide }),
  clearAllGuides: () => set({ horizontalGuides: [], verticalGuides: [] }),
}));
