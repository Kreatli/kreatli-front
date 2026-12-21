import { create } from 'zustand';

interface GoogleSignUp {
  signUpToken: string;
  email: string;
  name?: string;
}

interface State {
  signUp: GoogleSignUp | null;
  setSignUp: (signUp: GoogleSignUp | null) => void;
}

/** Someone Google has confirmed but who has no Kreatli account yet. Kept in memory while they finish signing up. */
export const useGoogleSignUp = create<State>((set) => ({
  signUp: null,
  setSignUp: (signUp) => set({ signUp }),
}));
