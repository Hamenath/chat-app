import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AppState, AppStateStatus } from "react-native";
import type { AuthError, Session, User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export interface PrivacySettings {
  readReceipts: boolean;
  strictSecurityMode: boolean;
  showLastSeen: boolean;
}

export interface UserProfile {
  id: string;
  username: string | null;
  full_name: string;
  bio: string;
  avatar_url: string | null;
  cover_url: string | null;
  status_text: string;
  last_seen: string;
  is_online: boolean;
  privacy_settings: PrivacySettings;
  push_token: string | null;
}

interface AuthResult {
  error: AuthError | Error | null;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<AuthResult>;
  signUpWithEmail: (
    email: string,
    password: string,
    fullName?: string,
    username?: string
  ) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const fetchProfile = useCallback(async (authUser: User) => {
    if (!isSupabaseConfigured) return;
<<<<<<< HEAD
    const nowIso = new Date().toISOString();

    const { data: existing } = await supabase
=======
    await supabase
      .from("profiles")
      .update({ is_online: true, last_seen: new Date().toISOString() })
      .eq("id", userId);

    const { data, error } = await supabase
>>>>>>> dc04e67ff926fb152b4f67bc22d077c57d3e3af9
      .from("profiles")
      .select(
        "id, username, full_name, bio, avatar_url, cover_url, status_text, last_seen, is_online, privacy_settings, push_token"
      )
      .eq("id", authUser.id)
      .maybeSingle<UserProfile>();

    const metaName =
      typeof authUser.user_metadata?.full_name === "string"
        ? authUser.user_metadata.full_name.trim()
        : "";
    const emailPrefix = authUser.email?.split("@")[0] ?? "PING User";
    const resolvedName = metaName || emailPrefix;
    const metaUsername =
      typeof authUser.user_metadata?.username === "string"
        ? authUser.user_metadata.username.trim()
        : null;

    if (!existing || !existing.full_name?.trim()) {
      const { data: upserted } = await supabase
        .from("profiles")
        .upsert({
          id: authUser.id,
          full_name: resolvedName,
          username: existing?.username ?? metaUsername,
          is_online: true,
          last_seen: nowIso,
        })
        .select(
          "id, username, full_name, bio, avatar_url, cover_url, status_text, last_seen, is_online, privacy_settings, push_token"
        )
        .maybeSingle<UserProfile>();

      if (upserted) setProfile(upserted);
      return;
    }

    await supabase
      .from("profiles")
      .update({ is_online: true, last_seen: nowIso })
      .eq("id", authUser.id);

    setProfile({ ...existing, is_online: true, last_seen: nowIso });
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    await fetchProfile(user);
  }, [user, fetchProfile]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        if (data.session?.user) {
          void fetchProfile(data.session.user);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        setUser(nextSession?.user ?? null);
        if (nextSession?.user) {
          void fetchProfile(nextSession.user);
        } else {
          setProfile(null);
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [fetchProfile]);

  // Realtime profile sync + AppState online presence
  useEffect(() => {
    if (!isSupabaseConfigured || !user) return;

    const channel = supabase
      .channel(`profile-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${user.id}`,
        },
        (payload) => {
          const next = payload.new as UserProfile;
          if (next?.id) {
            setProfile(next);
          }
        }
      )
      .subscribe();

    const appSub = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        const online = nextState === "active";
        void supabase
          .from("profiles")
          .update({
            is_online: online,
            last_seen: new Date().toISOString(),
          })
          .eq("id", user.id);
      }
    );

    return () => {
      void supabase.removeChannel(channel);
      appSub.remove();
    };
  }, [user]);

  const signInWithEmail = async (
    email: string,
    password: string
  ): Promise<AuthResult> => {
    if (!isSupabaseConfigured) {
      return {
        error: new Error(
          "Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY."
        ),
      };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    return { error };
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    fullName?: string,
    username?: string
  ): Promise<AuthResult> => {
    if (!isSupabaseConfigured) {
      return {
        error: new Error(
          "Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY."
        ),
      };
    }

    const cleanUsername = username?.trim() || null;
    if (cleanUsername) {
      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", cleanUsername)
        .maybeSingle<{ id: string }>();

      if (existing) {
        return { error: new Error(`${cleanUsername} is already taken.`) };
      }
    }

    const cleanName = fullName?.trim() || "PING User";
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: cleanName,
          username: cleanUsername,
        },
      },
    });
    if (error) return { error };

    if (data.user) {
<<<<<<< HEAD
      await fetchProfile(data.user);
=======
      await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: cleanName,
        username: cleanUsername,
        is_online: true,
        last_seen: new Date().toISOString(),
      });
      await fetchProfile(data.user.id);
>>>>>>> dc04e67ff926fb152b4f67bc22d077c57d3e3af9
    }
    return { error: null };
  };

  const signOut = async () => {
    if (!isSupabaseConfigured) return;
    if (user) {
      await supabase
        .from("profiles")
        .update({ is_online: false, last_seen: new Date().toISOString() })
        .eq("id", user.id);
    }
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        loading,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
