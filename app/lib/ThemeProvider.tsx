"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { createClient } from "./supabase/client";

export type Theme =
  | "classic"
  | "professional"
  | "elegant"
  | "dark";

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

const validThemes: Theme[] = [
  "classic",
  "professional",
  "elegant",
  "dark",
];

export function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [theme, setThemeState] = useState<Theme>("professional");

  useEffect(() => {
    const supabase = createClient();

    let active = true;
    let requestId = 0;

    function applyTheme(newTheme: Theme) {
      if (!active) return;

      setThemeState(newTheme);
      document.documentElement.dataset.theme = newTheme;
    }

    async function loadUserTheme(userId: string | null) {
      const currentRequest = ++requestId;

      if (!userId) {
        applyTheme("professional");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("theme")
        .eq("id", userId)
        .maybeSingle();

      if (!active || currentRequest !== requestId) return;

      const savedTheme = data?.theme as Theme | undefined;

      if (!error && savedTheme && validThemes.includes(savedTheme)) {
        applyTheme(savedTheme);
      } else {
        applyTheme("professional");
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const userId = session?.user?.id ?? null;

      setTimeout(() => {
        void loadUserTheme(userId);
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  function setTheme(newTheme: Theme) {
    if (!validThemes.includes(newTheme)) return;

    setThemeState(newTheme);
    document.documentElement.dataset.theme = newTheme;

    const supabase = createClient();

    void (async () => {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) return;

      const { error } = await supabase
        .from("profiles")
        .update({ theme: newTheme })
        .eq("id", user.id);

      if (error) {
        console.error("Could not save theme:", error.message);
      }
    })();
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}