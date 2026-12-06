"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

export default function ResetPasswordPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === "PASSWORD_RECOVERY" && session) {
        setVerified(true);
        setChecking(false);
      }
    });

    async function checkRecoverySession() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      const hash = window.location.hash;
      const hasRecoveryHash = hash.includes("type=recovery");

      if (!error && data.session && hasRecoveryHash) {
        setVerified(true);
        setChecking(false);
        return;
      }

      if (!error && data.session) {
        setVerified(true);
        setChecking(false);
        return;
      }

      setMessage(
        "Invalid or expired password reset link. Please request a new reset link."
      );
      setChecking(false);
    }

    checkRecoverySession();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function handlePasswordUpdate(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();
    setMessage("");

    if (newPassword.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage(
        "Password Mismatch! New Password and Confirm Password do not match."
      );
      return;
    }

    setLoading(true);

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError || !data.session || !verified) {
        setMessage(
          "Your password reset session is invalid or expired. Please request a new reset link."
        );
        return;
      }

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        setMessage("Password update failed: " + error.message);
        return;
      }

      await supabase.auth.signOut();

      router.replace("/login?password=updated");
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle =
    "w-full rounded-xl border border-[#e6d8cc] bg-[#fffdfa] px-4 py-3.5 text-sm text-[#30251f] placeholder:text-[#a69a90] outline-none focus:border-[#a95735] focus:ring-2 focus:ring-[#a95735]/15";

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f8f5f0] via-[#f5e9dc] to-[#ead8c7] px-4 py-10">

      <div className="w-full max-w-md rounded-[28px] border border-white/70 bg-white p-7 text-[#30251f] shadow-xl sm:p-9">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black">
            Bake<span className="text-[#a95735]">Smart</span>
          </h1>

          <p className="mt-2 text-xs font-semibold uppercase tracking-[3px] text-[#a95735]">
            Bakery Management Tools
          </p>
        </div>

        <h2 className="text-2xl font-extrabold">
          Reset Your Password
        </h2>

        <p className="mt-2 text-sm text-[#75675d]">
          Create a new password for your BakeSmart account.
        </p>

        {checking ? (
          <p className="mt-7 text-center text-sm text-[#75675d]">
            Verifying your reset link...
          </p>
        ) : verified ? (
          <form
            onSubmit={handlePasswordUpdate}
            className="mt-7 space-y-4"
          >

            <div>
              <label className="mb-2 block text-sm font-semibold">
                New Password
              </label>

              <input
                className={inputStyle}
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Confirm New Password
              </label>

              <input
                className={inputStyle}
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
                minLength={8}
              />
            </div>

            <p className="text-xs text-[#75675d]">
              Password must contain at least 8 characters.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-[#a95735] to-[#874329] p-4 font-bold text-white shadow-lg disabled:opacity-60"
            >
              {loading ? "Updating Password..." : "Update Password"}
            </button>

          </form>
        ) : null}

        {message && (
          <p className="mt-4 break-words rounded-xl bg-red-50 p-3 text-center text-sm text-red-600">
            {message}
          </p>
        )}

        {!checking && !verified && (
          <button
            type="button"
            onClick={() => router.replace("/login")}
            className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#a95735] to-[#874329] p-4 font-bold text-white"
          >
            Back to Login
          </button>
        )}

      </div>
    </main>
  );
}