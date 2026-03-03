import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type AppRole = "brand" | "creator";

interface AuthContextType {
  session: Session | null;
  user: User | null;
  role: AppRole | null;
  profile: any | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName?: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signInWithGoogle: () => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  setRole: (role: AppRole) => Promise<{ error: any }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRoleState] = useState<AppRole | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRole = async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();
    return (data?.role as AppRole) ?? null;
  };

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    return data;
  };

  const refreshProfile = async () => {
    if (!user) return;
    const [r, p] = await Promise.all([fetchRole(user.id), fetchProfile(user.id)]);
    setRoleState(r);
    setProfile(p);
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          setTimeout(async () => {
            const [r, p] = await Promise.all([
              fetchRole(session.user.id),
              fetchProfile(session.user.id),
            ]);
            setRoleState(r);
            setProfile(p);
            setLoading(false);
          }, 0);
        } else {
          setRoleState(null);
          setProfile(null);
          setLoading(false);
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        Promise.all([fetchRole(session.user.id), fetchProfile(session.user.id)]).then(
          ([r, p]) => {
            setRoleState(r);
            setProfile(p);
            setLoading(false);
          }
        );
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, displayName?: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName || email },
        emailRedirectTo: window.location.origin,
      },
    });
    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setRoleState(null);
    setProfile(null);
  };

  const setRole = async (newRole: AppRole) => {
    if (!user) return { error: new Error("Not authenticated") };
    
    const { error } = await supabase.from("user_roles").insert({
      user_id: user.id,
      role: newRole,
    });
    if (error) return { error };

    await supabase.from("profiles").update({ user_role: newRole }).eq("user_id", user.id);

    const profileData = await fetchProfile(user.id);
    if (profileData) {
      if (newRole === "brand") {
        await supabase.from("brand_profiles").insert({ user_id: profileData.id });
      } else {
        await supabase.from("creator_profiles").insert({ user_id: profileData.id });
      }
    }

    setRoleState(newRole);
    setProfile(profileData);
    return { error: null };
  };

  return (
    <AuthContext.Provider
      value={{ session, user, role, profile, loading, signUp, signIn, signInWithGoogle, signOut, setRole, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
