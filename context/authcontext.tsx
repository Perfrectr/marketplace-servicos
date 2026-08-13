import {
    createContext,
    PropsWithChildren,
    useContext,
    useEffect,
    useState,
  } from 'react';
  
  import { Session } from '@supabase/supabase-js';
  
  import { supabase } from '../lib/supabase';
  import { Profile } from '../types/database';
  
  interface AuthContextData {
    session: Session | null;
    profile: Profile | null;
    loading: boolean;
    signOut: () => Promise<void>;
    refreshProfile: () => Promise<void>;
  }
  
  const AuthContext = createContext<AuthContextData>({
    session: null,
    profile: null,
    loading: true,
    signOut: async () => {},
    refreshProfile: async () => {},
  });
  
  export function AuthProvider({ children }: PropsWithChildren) {
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
  
    async function loadProfile(userId: string) {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
  
      setProfile(data);
    }
  
    async function refreshProfile() {
      if (session?.user?.id) {
        await loadProfile(session.user.id);
      }
    }
  
    useEffect(() => {
      supabase.auth.getSession().then(async ({ data }) => {
        setSession(data.session);
  
        if (data.session?.user) {
          await loadProfile(data.session.user.id);
        }
  
        setLoading(false);
      });
  
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (_, newSession) => {
        setSession(newSession);
  
        if (newSession?.user) {
          await loadProfile(newSession.user.id);
        } else {
          setProfile(null);
        }
  
        setLoading(false);
      });
  
      return () => {
        subscription.unsubscribe();
      };
    }, []);
  
    async function signOut() {
      await supabase.auth.signOut();
      setProfile(null);
      setSession(null);
    }
  
    return (
      <AuthContext.Provider
        value={{
          session,
          profile,
          loading,
          signOut,
          refreshProfile,
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }
  
  export function useAuth() {
    return useContext(AuthContext);
  }