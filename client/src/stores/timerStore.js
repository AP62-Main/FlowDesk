import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import * as timeEntriesApi from '../api/timeEntries.api';
import toast from 'react-hot-toast';

const useTimerStore = create(
  persist(
    (set, get) => ({
      isRunning: false,
      activeProject: null,
      startTime: null,
      elapsed: 0,
      sessions: [],
      pomodoroMode: false,
      pomodoroTime: 25 * 60, // 25 minutes in seconds
      pomodoroPhase: 'work', // 'work' | 'break'
      pomodoroCount: 0,

      start: (project = null) => {
        set({
          isRunning: true,
          activeProject: project,
          startTime: Date.now() - get().elapsed * 1000,
        });
      },

      stop: async () => {
        const { startTime, activeProject, elapsed } = get();
        const duration = elapsed;
        set({ isRunning: false, elapsed: 0, startTime: null });

        if (duration > 60) {
          // Only save if more than 1 minute
          try {
            const entry = {
              projectId: activeProject?._id,
              duration,
              startedAt: new Date(startTime).toISOString(),
              endedAt: new Date().toISOString(),
            };
            await timeEntriesApi.createTimeEntry(entry);
            set((state) => ({ sessions: [entry, ...state.sessions.slice(0, 9)] }));
            toast.success(`Session logged: ${Math.round(duration / 60)} min`);
          } catch (err) {}
        }
      },

      tick: () => {
        const { isRunning, startTime } = get();
        if (isRunning && startTime) {
          const elapsed = Math.floor((Date.now() - startTime) / 1000);
          set({ elapsed });
        }
      },

      reset: () => set({ isRunning: false, elapsed: 0, startTime: null }),

      togglePomodoro: () => set((state) => ({ pomodoroMode: !state.pomodoroMode })),

      setPomodoroTime: (seconds) => set({ pomodoroTime: seconds }),

      pomodoroTick: () => {
        const { pomodoroTime, pomodoroPhase, pomodoroCount } = get();
        if (pomodoroTime <= 1) {
          // Switch phase
          const newPhase = pomodoroPhase === 'work' ? 'break' : 'work';
          const newCount = pomodoroPhase === 'work' ? pomodoroCount + 1 : pomodoroCount;
          const newTime = newPhase === 'work' ? 25 * 60 : 5 * 60;
          set({ pomodoroTime: newTime, pomodoroPhase: newPhase, pomodoroCount: newCount });
          toast.success(newPhase === 'break' ? '☕ Break time!' : '💪 Back to work!');
        } else {
          set({ pomodoroTime: pomodoroTime - 1 });
        }
      },

      setActiveProject: (project) => set({ activeProject: project }),
    }),
    {
      name: 'flowdesk-timer',
      partialize: (state) => ({ sessions: state.sessions, pomodoroMode: state.pomodoroMode }),
    }
  )
);

export default useTimerStore;
