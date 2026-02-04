import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Define the shape of the User object
// This MUST match the data we send from the backend
interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'student' | 'faculty' | 'admin';
  // Optional fields (since they depend on role)
  phone?: string;
  rollNumber?: string;
  programme?: string;
  specialization?: string;
  year?: string;
  section?: string;
  department?: string;
  profileImagePath?: string;
}

// Define the shape of our store's state
interface AuthState {
  user: User | null;
  token: string | null;
  isHydrated: boolean; // <-- NEW: To track if storage is loaded
  login: (user: User, token: string) => void;
  logout: () => void;
  setHydrated: () => void; // <-- NEW: Action to mark as hydrated
}

/**
 * create the auth store with persistence
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // Initial state
      user: null,
      token: null,
      isHydrated: false, // <-- NEW: Start as not hydrated

      // Action to set user and token
      login: (user, token) => {
        set({ user, token });
      },

      // Action to clear user and token
      logout: () => {
        set({ user: null, token: null });
      },

      // --- NEW ACTION ---
      // Action to set hydration status to true
      setHydrated: () => {
        set({ isHydrated: true });
      },
    }),
    {
      // --- UPDATED PERSISTENCE ---
      name: 'auth-storage', // Name of the item in localStorage
      storage: createJSONStorage(() => localStorage), // Use localStorage
      // This function runs AFTER the store is rehydrated from localStorage
      onRehydrateStorage: () => {
        // We can now set our hydrated flag to true
        return (state) => {
          if (state) {
            state.setHydrated();
          }
        };
      },
    }
  )
);