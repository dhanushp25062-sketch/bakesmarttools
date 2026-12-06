"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

export default function LoginPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryMessage, setRecoveryMessage] = useState("");
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        setMessage("Incorrect email or password. Please try again.");
        return;
      }

      router.replace("/");
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function openForgotPassword() {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setMessage("Please enter your email address first.");
      return;
    }

    setMessage("");
    setRecoveryEmail(cleanEmail);
    setRecoveryMessage("");
    setShowForgotPassword(true);
  }

  async function sendResetLink() {
    setRecoveryMessage("");
    setRecoveryLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        recoveryEmail,
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) {
        setRecoveryMessage(
          "Unable to send the reset link. Please try again."
        );
        return;
      }

      setRecoveryMessage(
        "If an account exists with this email, a password reset link has been sent. Please check your inbox and spam folder."
      );
    } catch {
      setRecoveryMessage("Something went wrong. Please try again.");
    } finally {
      setRecoveryLoading(false);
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
          Welcome Back!
        </h2>

        <p className="mt-2 text-sm text-[#75675d]">
          Login to manage your bakery.
        </p>

        <form onSubmit={handleLogin} className="mt-7 space-y-4">

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Email Address
            </label>

            <input
              className={inputStyle}
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Password
            </label>

            <input
              className={inputStyle}
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <div className="mt-2 text-right">
              <button
                type="button"
                onClick={openForgotPassword}
                className="text-sm font-bold text-[#a95735] hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#a95735] to-[#874329] p-4 font-bold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging In..." : "Login"}
          </button>

        </form>

        {message && (
          <p className="mt-4 break-words rounded-xl bg-red-50 p-3 text-center text-sm text-red-600">
            {message}
          </p>
        )}

        <p className="mt-7 text-center text-sm text-[#75675d]">
          Don't have an account?{" "}
          <a href="/signup" className="font-bold text-[#a95735]">
            Create Account
          </a>
        </p>

      </div>

      {showForgotPassword && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">

          <div className="my-auto w-full max-w-md rounded-[25px] bg-white p-6 text-[#30251f] shadow-2xl sm:p-8">

            <h2 className="text-2xl font-extrabold text-center">
              Forgot Password?
            </h2>

            <p className="mt-2 text-center text-sm text-[#75675d]">
              Reset your BakeSmart account password.
            </p>

            <div className="mt-6">
              <label className="mb-2 block text-sm font-semibold">
                Registered Email Address
              </label>

              <input
                className={`${inputStyle} bg-gray-100`}
                type="email"
                value={recoveryEmail}
                readOnly
              />

              <p className="mt-3 text-xs leading-5 text-[#75675d]">
                Please use your valid registered email address. If you
                registered with an incorrect or fake email, you may not
                be able to recover your account. A valid email is required
                to receive the password reset link.
              </p>
            </div>

            <button
              type="button"
              onClick={sendResetLink}
              disabled={recoveryLoading}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#a95735] to-[#874329] p-4 font-bold text-white shadow-lg disabled:opacity-60"
            >
              {recoveryLoading
                ? "Sending Reset Link..."
                : "Send Password Reset Link"}
            </button>

            {recoveryMessage && (
              <p className="mt-4 break-words rounded-xl bg-orange-50 p-3 text-center text-sm text-[#a95735]">
                {recoveryMessage}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                setShowForgotPassword(false);
                setRecoveryMessage("");
              }}
              className="mt-5 w-full rounded-xl border border-[#e6d8cc] p-3 text-sm font-bold text-[#75675d] hover:bg-[#fffdfa]"
            >
              Back to Login
            </button>

          </div>
        </div>
      )}

    </main>
  );
}