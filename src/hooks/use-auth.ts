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

    // Hardcode Super Admin role check based on email (for initial setup)
    if (user?.email === SUPER_ADMIN_EMAIL) {
        return 'super_admin';
    }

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
    const { data: listener } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      
      if (currentSession?.user) {
        const userRole = await fetchUserRole(currentSession.user.id);
        setRole(userRole);
      } else {
        setRole(null);
      }
      setIsLoading(false);
    });

    // Initial session check
    supabase.auth.getSession().then(async ({ data: { session: initialSession } }) => {
        setSession(initialSession);
        setUser(initialSession?.user ?? null);
        if (initialSession?.user) {
            const userRole = await fetchUserRole(initialSession.user.id);
            setRole(userRole);
        }
        setIsLoading(false);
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