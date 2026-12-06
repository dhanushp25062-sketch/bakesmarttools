"use client";

import { useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

export default function AuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const pathname = usePathname();

  const publicPages = ["/login", "/signup", "/reset-password"];
  const isPublicPage = publicPages.includes(pathname);

  const isResetPasswordPage = pathname === "/reset-password";

  useEffect(() => {
    let mounted = true;

    async function checkAuth() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      const session = error ? null : data.session;

      if (!session && !isPublicPage) {
        router.replace("/login");
        return;
      }

      if (session && isPublicPage && !isResetPasswordPage) {
        router.replace("/");
      }
    }

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === "SIGNED_OUT" && !isPublicPage) {
        router.replace("/login");
      }

      if (session && isPublicPage && !isResetPasswordPage) {
        router.replace("/");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [
    pathname,
    isPublicPage,
    isResetPasswordPage,
    router,
    supabase,
  ]);

  return <>{children}</>;
}