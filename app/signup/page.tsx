"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

export default function SignupPage() {
  const supabase = createClient();
  const router = useRouter();

  const [ownerName, setOwnerName] = useState("");
  const [bakeryName, setBakeryName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function createAccount(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setSuccess(false);

    if (
      !ownerName.trim() ||
      !bakeryName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setMessage("Please fill all required fields.");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setMessage("Please enter a valid email format.");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match. Please enter the same password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            owner_name: ownerName.trim(),
            bakery_name: bakeryName.trim(),
            phone: phone.trim(),
          },
        },
      });

      if (error) {
        setMessage(error.message);
        setLoading(false);
        return;
      }

      if (!data.user) {
        setMessage("Account creation failed. Please try again.");
        setLoading(false);
        return;
      }

      if (!data.session) {
        setMessage(
          "Account created, but email confirmation is enabled in Supabase. Please turn it OFF to use our selected signup system."
        );
        setLoading(false);
        return;
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: data.user.id,
          owner_name: ownerName.trim(),
          bakery_name: bakeryName.trim(),
          phone: phone.trim(),
        });

      if (profileError) {
        setMessage(
          "Account created, but profile save failed: " +
            profileError.message
        );
        setLoading(false);
        return;
      }

      router.replace("/");
    } catch {
      setMessage("Something went wrong. Please try again.");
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
          Create Your Account
        </h2>

        <p className="mt-2 text-sm text-[#75675d]">
          Start managing your bakery smarter with BakeSmart Tools.
        </p>

        <form onSubmit={createAccount} className="mt-7 space-y-4">

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Owner Name *
            </label>
            <input
              className={inputStyle}
              placeholder="Enter your name"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Bakery Name *
            </label>
            <input
              className={inputStyle}
              placeholder="Enter bakery name"
              value={bakeryName}
              onChange={(e) => setBakeryName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Email Address *
            </label>
            <input
              className={inputStyle}
              type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Mobile Number (Optional)
            </label>
            <input
              className={inputStyle}
              type="tel"
              placeholder="Enter mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Password *
            </label>
            <input
              className={inputStyle}
              type="password"
              placeholder="Create password (minimum 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Confirm Password *
            </label>
            <input
              className={inputStyle}
              type="password"
              placeholder="Enter password again"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#a95735] to-[#874329] p-4 font-bold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        {message && (
          <p
            className={`mt-4 break-words rounded-xl p-3 text-center text-sm ${
              success
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {message}
          </p>
        )}

        <p className="mt-7 text-center text-sm text-[#75675d]">
          Already have an account?{" "}
          <a href="/login" className="font-bold text-[#a95735]">
            Login
          </a>
        </p>

      </div>
    </main>
  );
}