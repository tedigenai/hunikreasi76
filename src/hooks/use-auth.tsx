import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Session, User } from '@supabase/supabase-js';
import { showSuccess, showError } from '@/utils/toast';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  role: 'super_admin' | 'admin' | 'partner' | 'user' | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
  fetchUserRole: (userId: string) => Promise<'super_admin' | 'admin' | 'partner' | 'user' | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SUPER_ADMIN_EMAIL = "admin@hunikreasi.com";

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'super_admin' | 'admin' | 'partner' | 'user' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUserRole = async (userId: string): Promise<'super_admin' | 'admin' | 'partner' | 'user' | null> => {
    if (!userId) return null;

    // 1. Check for Super Admin based on email
    const currentUser = await supabase.auth.getUser();
    if (currentUser.data.user?.email === SUPER_ADMIN_EMAIL) {
        return 'super_admin';
    }

    // 2. Fetch role from profiles table
    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found
      console.error("Error fetching role:", error);
      return null;
    }

    return (data?.role as 'admin' | 'partner' | 'user') || 'user';
  };

  useEffect(() => {
    const handleSession = async (currentSession: Session | null) => {
        setSession(currentSession);
        const currentUser = currentSession?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
            const userRole = await fetchUserRole(currentUser.id);
            setRole(userRole);
        } else {
            setRole(null);
        }
        setIsLoading(false);
    };

    // 1. Initial session check
    supabase.auth.getSession().then(async ({ data: { session: initialSession } }) => {
        await handleSession(initialSession);
    });

    // 2. Listener for auth state changes
    const { data: listener } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') {
        // When signing in, we need to ensure the role is fetched before setting loading to false
        setIsLoading(true);
        await handleSession(currentSession);
      } else if (event === 'SIGNED_OUT') {
        setSession(null);
        setUser(null);
        setRole(null);
        setIsLoading(false);
      }
    });

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    setIsLoading(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      showError("Gagal logout: " + error.message);
    } else {
      setRole(null);
      setUser(null);
      setSession(null);
      showSuccess("Anda telah logout.");
    }
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider value={{ session, user, role, isLoading, signOut, fetchUserRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};