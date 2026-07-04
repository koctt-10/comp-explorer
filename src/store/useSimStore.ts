import { create } from 'zustand';
import type { SimulationState, ScenarioType } from '../simulation/types';
import { createInitialState, stepSimulation, changeScenario } from '../simulation/engine';

interface SimStore {
  sim: SimulationState;
  activeComponent: string | null;
  selectedLesson: string | null;
  showOnboarding: boolean;

  // Actions
  start: () => void;
  pause: () => void;
  reset: () => void;
  step: () => void;
  setSpeed: (speed: number) => void;
  setScenario: (scenario: ScenarioType) => void;
  setMode: (mode: 'beginner' | 'intermediate' | 'advanced') => void;
  setActiveComponent: (component: string | null) => void;
  setSelectedLesson: (lesson: string | null) => void;
  dismissOnboarding: () => void;
  tick: () => void;
}

export const useSimStore = create<SimStore>((set) => ({
  sim: createInitialState('sort_array'),
  activeComponent: null,
  selectedLesson: null,
  showOnboarding: true,

  start: () => set((state) => ({ sim: { ...state.sim, running: true } })),
  pause: () => set((state) => ({ sim: { ...state.sim, running: false } })),
  reset: () => set((state) => ({
    sim: { ...createInitialState(state.sim.scenario), running: false },
  })),
  step: () => set((state) => ({ sim: stepSimulation(state.sim) })),
  setSpeed: (speed) => set((state) => ({ sim: { ...state.sim, speed } })),
  setScenario: (scenario) => set((state) => ({
    sim: changeScenario(state.sim, scenario),
  })),
  setMode: (mode) => set((state) => ({ sim: { ...state.sim, mode } })),
  setActiveComponent: (activeComponent) => set({ activeComponent }),
  setSelectedLesson: (selectedLesson) => set({ selectedLesson }),
  dismissOnboarding: () => set({ showOnboarding: false }),
  tick: () => set((state) => {
    if (!state.sim.running) return state;
    return { sim: stepSimulation(state.sim) };
  }),
}));
