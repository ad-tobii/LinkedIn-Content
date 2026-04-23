import { create } from 'zustand'

export const useJobStore = create((set) => ({
  activeJobs: {},

  startJob: (jobID) =>
    set((s) => ({
      activeJobs: {
        ...s.activeJobs,
        [jobID]: { status: 'Pending', result: null, clientRecId: null },
      },
    })),

  updateJob: (jobID, update) =>
    set((s) => ({
      activeJobs: {
        ...s.activeJobs,
        [jobID]: { ...s.activeJobs[jobID], ...update },
      },
    })),

  clearJob: (jobID) =>
    set((s) => {
      const next = { ...s.activeJobs }
      delete next[jobID]
      return { activeJobs: next }
    }),
}))
