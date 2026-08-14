import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Candidate store — persisted to localStorage.
 * Holds the magic-link token, all saved answers, and the current question index.
 * No JWT is used here; the token comes from the URL query parameter `?t=...`.
 */
export const useCandidateStore = create(
  persist(
    (set) => ({
      /** The magic-link token extracted from the URL. */
      token: null,

      /** Map of { [questionId]: 'A' | 'B' | 'C' } */
      answers: {},

      /** Zero-based index of the currently displayed question. */
      currentIndex: 0,

      /** Store the candidate token (called once on page load). */
      setToken: (token) => set({ token }),

      /** Record an answer for a specific question id. */
      setAnswer: (questionId, value) =>
        set((state) => ({
          answers: { ...state.answers, [questionId]: value },
        })),

      /** Jump to a specific question by index. */
      setCurrentIndex: (i) => set({ currentIndex: i }),

      /** Full reset — called after submission or on error. */
      resetSession: () =>
        set({ token: null, answers: {}, currentIndex: 0 }),
    }),
    {
      name: 'metronmind-candidate',
      partialize: (state) => ({
        token: state.token,
        answers: state.answers,
        currentIndex: state.currentIndex,
      }),
    }
  )
)
