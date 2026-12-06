"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";
import { useTheme, type Theme } from "../lib/ThemeProvider";
import { useLanguage } from "../lib/LanguageProvider";
import type { Language } from "../lib/language";

type SectionId =
  | "appearance"
  | "profile"
  | "security"
  | "language"
  | "date"
  | "backup"
  | "guide";

type BakeryProfile = {
  ownerName: string;
  bakeryName: string;
  phone: string;
  email: string;
};

const themeOptions: {
  id: Theme;
  name: string;
  description: string;
  color: string;
  light: string;
}[] = [
  { id: "classic", name: "Classic Bakery", description: "Warm and traditional bakery style", color: "#a95735", light: "#f7eee7" },
  { id: "professional", name: "Professional", description: "Clean and modern business style", color: "#24476b", light: "#e3ebf5" },
  { id: "elegant", name: "Elegant", description: "Soft premium appearance", color: "#89618f", light: "#eae0ed" },
  { id: "dark", name: "Dark Mode", description: "Comfortable dark appearance", color: "#d28a62", light: "#38302c" },
];

const sectionCopy: Record<Language, Record<SectionId | "logout", { title: string; description: string }>> = {
  en: {
    appearance: { title: "Appearance & Themes", description: "Choose the look and feel of your bakery workspace." },
    profile: { title: "Bakery Profile", description: "View and update your registered bakery details." },
    security: { title: "Account & Security", description: "Manage your account access and password." },
    language: { title: "Language", description: "Choose the language used in BakeSmart Tools." },
    date: { title: "Date & Time", description: "Set how dates and times are displayed." },
    backup: { title: "Data & Backup", description: "Download a copy of the bakery information saved on this device." },
    guide: { title: "How to Use", description: "Learn how to use the main areas of BakeSmart Tools." },
    logout: { title: "Logout", description: "Sign out of your BakeSmart account on this device." },
  },
  kn: {
    appearance: { title: "ವಿನ್ಯಾಸ ಮತ್ತು ಥೀಮ್‌ಗಳು", description: "ನಿಮ್ಮ ಬೇಕರಿ ವೆಬ್‌ಸೈಟ್‌ನ ವಿನ್ಯಾಸವನ್ನು ಆಯ್ಕೆಮಾಡಿ." },
    profile: { title: "ಬೇಕರಿ ಪ್ರೊಫೈಲ್", description: "ನೋಂದಾಯಿತ ಬೇಕರಿ ಮಾಹಿತಿಯನ್ನು ನೋಡಿ ಮತ್ತು ಬದಲಾಯಿಸಿ." },
    security: { title: "ಖಾತೆ ಮತ್ತು ಭದ್ರತೆ", description: "ಖಾತೆ ಪ್ರವೇಶ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಿರ್ವಹಿಸಿ." },
    language: { title: "ಭಾಷೆ", description: "BakeSmart Tools ಬಳಸುವ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ." },
    date: { title: "ದಿನಾಂಕ ಮತ್ತು ಸಮಯ", description: "ದಿನಾಂಕ ಮತ್ತು ಸಮಯ ತೋರಿಸುವ ವಿಧಾನ ಆಯ್ಕೆಮಾಡಿ." },
    backup: { title: "ಡೇಟಾ ಮತ್ತು ಬ್ಯಾಕಪ್", description: "ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಿದ ಬೇಕರಿ ಮಾಹಿತಿಯನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ." },
    guide: { title: "ಬಳಸುವ ವಿಧಾನ", description: "BakeSmart Tools‌ನ ಮುಖ್ಯ ವಿಭಾಗಗಳನ್ನು ಬಳಸುವುದನ್ನು ತಿಳಿಯಿರಿ." },
    logout: { title: "ಲಾಗ್ ಔಟ್", description: "ಈ ಸಾಧನದಿಂದ ನಿಮ್ಮ BakeSmart ಖಾತೆಯಿಂದ ನಿರ್ಗಮಿಸಿ." },
  },
  hi: {
    appearance: { title: "दिखावट और थीम", description: "अपने बेकरी वर्कस्पेस का लुक चुनें।" },
    profile: { title: "बेकरी प्रोफ़ाइल", description: "अपनी रजिस्टर्ड बेकरी जानकारी देखें और अपडेट करें।" },
    security: { title: "अकाउंट और सुरक्षा", description: "अपने अकाउंट और पासवर्ड को मैनेज करें।" },
    language: { title: "भाषा", description: "BakeSmart Tools की भाषा चुनें।" },
    date: { title: "तारीख और समय", description: "तारीख और समय दिखाने का तरीका चुनें।" },
    backup: { title: "डेटा और बैकअप", description: "इस डिवाइस पर सेव बेकरी जानकारी डाउनलोड करें।" },
    guide: { title: "कैसे इस्तेमाल करें", description: "BakeSmart Tools के मुख्य सेक्शन इस्तेमाल करना सीखें।" },
    logout: { title: "लॉग आउट", description: "इस डिवाइस से अपने BakeSmart अकाउंट से साइन आउट करें।" },
  },
};

const categories: { id: SectionId; icon: string }[] = [
  { id: "appearance", icon: "🎨" },
  { id: "profile", icon: "🏪" },
  { id: "security", icon: "🔐" },
  { id: "language", icon: "🌐" },
  { id: "date", icon: "🕒" },
  { id: "backup", icon: "📦" },
  { id: "guide", icon: "🎓" },
];

const storageKeys = [
  "bakesmart-orders",
  "bakesmart-products",
  "bakesmart-customers",
  "bakesmart-expenses",
];

function readLocalData() {
  const data: Record<string, unknown> = {};

  for (const key of storageKeys) {
    try {
      const raw = localStorage.getItem(key);
      data[key] = raw ? JSON.parse(raw) : [];
    } catch {
      data[key] = [];
    }
  }

  return data;
}

function downloadFile(content: BlobPart[], filename: string, type: string) {
  const blob = new Blob(content, { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function SettingsPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage } = useLanguage();

  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [notice, setNotice] = useState("");

  const [profile, setProfile] = useState<BakeryProfile>({
    ownerName: "",
    bakeryName: "",
    phone: "",
    email: "",
  });

  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");
  const [timeFormat, setTimeFormat] = useState("12");
  const [videoUrl, setVideoUrl] = useState("");

  const copy = sectionCopy[language];

  useEffect(() => {
    let mounted = true;

    const savedDate = localStorage.getItem("bakesmart-date-format");
    const savedTime = localStorage.getItem("bakesmart-time-format");

    if (savedDate === "DD/MM/YYYY" || savedDate === "MM/DD/YYYY") {
      setDateFormat(savedDate);
    }

    if (savedTime === "12" || savedTime === "24") {
      setTimeFormat(savedTime);
    }

    async function loadProfile() {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error || !session) {
        router.replace("/login");
        return;
      }

      setProfile((previous) => ({
        ...previous,
        email: session.user.email || "",
      }));

      const { data } = await supabase
        .from("profiles")
        .select("owner_name, bakery_name, phone")
        .eq("id", session.user.id)
        .single();

      if (!mounted) return;

      setProfile((previous) => ({
        ...previous,
        ownerName: data?.owner_name || "",
        bakeryName: data?.bakery_name || "",
        phone: data?.phone || "",
      }));
    }

    loadProfile();

    return () => {
      mounted = false;
    };
  }, [router, supabase]);

  async function handleSaveProfile() {
    setNotice("");

    if (!profile.ownerName.trim() || !profile.bakeryName.trim()) {
      setNotice("Please enter both owner name and bakery name.");
      return;
    }

    setSavingProfile(true);

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      setNotice("Your session has expired. Please log in again.");
      setSavingProfile(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        owner_name: profile.ownerName.trim(),
        bakery_name: profile.bakeryName.trim(),
        phone: profile.phone.trim(),
      })
      .eq("id", authData.user.id);

    setSavingProfile(false);

    setNotice(error ? error.message : "Bakery profile updated successfully.");
  }

  async function handleChangePassword() {
  setNotice("");

  if (!currentPassword) {
    alert("Please enter your current password.");
    return;
  }

  if (password.length < 8) {
    alert("Password must contain at least 8 characters.");
    return;
  }

  if (password !== confirmPassword) {
    alert(
      "⚠️ Password Mismatch!\n\nNew Password and Confirm Password do not match. Please enter the same password in both fields."
    );
    return;
  }

  if (currentPassword === password) {
    alert("New password must be different from your current password.");
    return;
  }

  setChangingPassword(true);

  try {
    const {
      data: userData,
      error: userError,
    } = await supabase.auth.getUser();

    const email = userData.user?.email;

    if (userError || !email) {
      alert("Unable to verify your account. Please log in again.");
      return;
    }

    const { error: verifyError } =
      await supabase.auth.signInWithPassword({
        email,
        password: currentPassword,
      });

    if (verifyError) {
      alert(
        "⚠️ Incorrect Password!\n\nYou entered the wrong current password. Please enter the correct password."
      );
      return;
    }

    const { error: updateError } =
      await supabase.auth.updateUser({
        password,
      });

    if (updateError) {
      alert("Password update failed: " + updateError.message);
      return;
    }

    setCurrentPassword("");
    setPassword("");
    setConfirmPassword("");

    alert("✅ Password🔐 Updated Successfully!");

  } catch {
    alert("Something went wrong. Please try again.");
  } finally {
    setChangingPassword(false);
  }
}

  async function handleLogout() {
    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      setNotice(error.message);
      setLoggingOut(false);
      setShowLogoutConfirm(false);
      return;
    }

    // Local bakery data is intentionally preserved.
    router.replace("/login");
  }

  function saveDateFormat(value: string) {
    setDateFormat(value);
    localStorage.setItem("bakesmart-date-format", value);
  }

  function saveTimeFormat(value: string) {
    setTimeFormat(value);
    localStorage.setItem("bakesmart-time-format", value);
  }

  function exportBakeryData() {
    try {
      const backup = {
        app: "BakeSmart Tools",
        backupVersion: 1,
        exportedAt: new Date().toISOString(),
        note: "This backup contains bakery data stored in this browser only.",
        data: readLocalData(),
      };

      const date = new Date().toISOString().slice(0, 10);

      downloadFile(
        [JSON.stringify(backup, null, 2)],
        `bakesmart-backup-${date}.json`,
        "application/json;charset=utf-8"
      );

      setNotice("Bakery backup downloaded successfully.");
    } catch {
      setNotice("Unable to download backup. Please try again.");
    }
  }

  function downloadReport() {
    try {
      const data = readLocalData();

      function getRecords(key: string): Record<string, unknown>[] {
        const value = data[key];

        return Array.isArray(value)
          ? value.filter(
              (item): item is Record<string, unknown> =>
                typeof item === "object" &&
                item !== null &&
                !Array.isArray(item)
            )
          : [];
      }

      function getNumber(
        record: Record<string, unknown>,
        keys: string[]
      ): number {
        for (const key of keys) {
          const value = record[key];

          if (value !== undefined && value !== null && value !== "") {
            const number = Number(
              String(value).replace(/[₹,\s]/g, "")
            );

            if (Number.isFinite(number)) return number;
          }
        }

        return 0;
      }

      const orders = getRecords("bakesmart-orders");
      const products = getRecords("bakesmart-products");
      const customers = getRecords("bakesmart-customers");
      const expenses = getRecords("bakesmart-expenses");

      const validOrders = orders.filter((order) => {
        const status = String(
          order.status || order.orderStatus || ""
        ).toLowerCase();

        return status !== "cancelled" && status !== "canceled";
      });

      const totalSales = validOrders.reduce(
        (sum, order) =>
          sum + getNumber(order, ["total", "totalAmount"]),
        0
      );

      const totalAdvance = validOrders.reduce(
        (sum, order) =>
          sum + getNumber(order, ["advance", "advancePaid"]),
        0
      );

      const pendingPayments = validOrders.reduce(
        (sum, order) => {
          const total = getNumber(order, ["total", "totalAmount"]);
          const advance = getNumber(order, ["advance", "advancePaid"]);

          return sum + Math.max(total - advance, 0);
        },
        0
      );

      const totalExpenses = expenses.reduce(
        (sum, expense) =>
          sum + getNumber(expense, ["amount", "total", "cost"]),
        0
      );

      const summaryRows = [
        ["BAKESMART TOOLS - DATA SUMMARY", ""],
        ["Generated On", new Date().toLocaleString("en-IN")],
        ["", ""],
        ["Section", "Total Records"],
        ["Orders", String(orders.length)],
        ["Products", String(products.length)],
        ["Customers", String(customers.length)],
        ["Expenses", String(expenses.length)],
        ["", ""],
        ["FINANCIAL SUMMARY", "Amount (INR)"],
        ["Total Sales (excluding cancelled orders)", totalSales.toFixed(2)],
        ["Total Advance Received", totalAdvance.toFixed(2)],
        ["Pending Payments", pendingPayments.toFixed(2)],
        ["Total Expenses", totalExpenses.toFixed(2)],
        ["Estimated Difference (Sales - Expenses)", (totalSales - totalExpenses).toFixed(2)],
        ["", ""],
        ["Note", "This summary includes data stored in this browser only."],
      ];

      const csv = summaryRows
        .map((row) =>
          row
            .map((cell) =>
              `"${String(cell).replace(/"/g, '""')}"`
            )
            .join(",")
        )
        .join("\r\n");

      const date = new Date().toISOString().slice(0, 10);

      downloadFile(
        ["\uFEFF", csv],
        `bakesmart-data-summary-${date}.csv`,
        "text/csv;charset=utf-8"
      );

      setNotice("Bakery data summary downloaded successfully.");
    } catch {
      setNotice("Unable to download data summary. Please try again.");
    }
  }

  const selectedTitle = activeSection
    ? copy[activeSection].title
    : "Settings";

  const cardStyle = useMemo(
    () => ({
      backgroundColor: "var(--card)",
      borderColor: "var(--border)",
      color: theme === "dark" ? "#f5f5f5" : "var(--foreground)",
    }),
    [theme]
  );

  return (
    <main
      className="min-h-screen transition-colors duration-300"
      style={{
        backgroundColor: theme === "elegant" ? "transparent" : "var(--background)",
        color: "var(--foreground)",
      }}
    >
      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-6 lg:px-8 lg:py-9">
        <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div
              className="flex items-center gap-2 text-sm font-bold"
              style={{ color: "var(--primary)" }}
            >
              <span>✦</span>
              <span>BakeSmart Tools</span>
            </div>

            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              {selectedTitle}
            </h1>

            <p className="mt-2 text-sm opacity-65">
              {activeSection
                ? copy[activeSection].description
                : "Manage your bakery workspace, preferences and account."}
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-80"
            style={{ backgroundColor: "var(--primary)" }}
          >
            ⌂ Dashboard
          </Link>
        </header>

        {activeSection === null ? (
          <>
            <section
              className="mb-7 overflow-hidden rounded-[30px] p-6 shadow-lg transition-colors duration-300 sm:p-8"
              style={{
                backgroundColor:
                  theme === "classic"
                    ? "#a95735"
                    : theme === "elegant"
                      ? "#e6d8eb"
                      : "#242321",
                color: theme === "elegant" ? "#49344f" : "#ffffff",
              }}
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div
                    className="inline-flex rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor:
                        theme === "elegant"
                          ? "rgba(137, 97, 143, 0.13)"
                          : "rgba(255,255,255,0.10)",
                      color:
                        theme === "elegant"
                          ? "#76547e"
                          : "rgba(255,255,255,0.70)",
                    }}
                  >
                    Workspace Preferences
                  </div>

                  <h2 className="mt-4 text-2xl font-black sm:text-3xl">
                    Your Bakery, Your Control.
                  </h2>

                  <p
                    className="mt-3 max-w-xl text-sm leading-6"
                    style={{
                      color:
                        theme === "elegant"
                          ? "#705b75"
                          : "rgba(255,255,255,0.65)",
                    }}
                  >
                    Everything you need to personalise and manage your BakeSmart workspace.
                  </p>
                </div>

                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl text-3xl"
                  style={{
                    backgroundColor:
                      theme === "elegant"
                        ? "rgba(137, 97, 143, 0.12)"
                        : "rgba(255,255,255,0.10)",
                    color: theme === "elegant" ? "#89618f" : "#ffffff",
                  }}
                >
                  ⚙
                </div>
              </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {categories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setNotice("");
                    setActiveSection(item.id);
                  }}
                  className="group rounded-[26px] border p-5 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-6"
                  style={cardStyle}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl"
                      style={{ backgroundColor: "var(--surface)" }}
                    >
                      {item.icon}
                    </span>

                    <span
                      className="text-xl opacity-40 transition group-hover:translate-x-1 group-hover:opacity-100"
                      style={{ color: "var(--primary)" }}
                    >
                      →
                    </span>
                  </div>

                  <h2 className="mt-5 text-lg font-black">
                    {copy[item.id].title}
                  </h2>

                  <p className="mt-2 text-sm leading-6 opacity-65">
                    {copy[item.id].description}
                  </p>
                </button>
              ))}
            </section>

            <button
              type="button"
              onClick={() => setShowLogoutConfirm(true)}
              className="mt-6 flex w-full items-center justify-between rounded-[24px] border border-red-200 bg-red-50 p-5 text-left transition hover:bg-red-100 sm:p-6"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-100 text-xl">
                  ↪
                </span>

                <div>
                  <h2 className="font-black text-red-800">
                    {copy.logout.title}
                  </h2>
                  <p className="mt-1 text-xs text-red-700/75">
                    {copy.logout.description}
                  </p>
                </div>
              </div>

              <span className="text-xl text-red-700">→</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                setActiveSection(null);
                setNotice("");
              }}
              className="mb-6 inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition hover:opacity-75"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--card)",
              }}
            >
              ← Back to Settings
            </button>

            {notice && (
              <div
                role="status"
                className="mb-5 rounded-2xl border px-4 py-3 text-sm font-semibold"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface)",
                }}
              >
                {notice}
              </div>
            )}

            {activeSection === "appearance" && (
              <section className="grid gap-4 sm:grid-cols-2">
                {themeOptions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTheme(item.id)}
                    aria-pressed={theme === item.id}
                    className="rounded-[26px] border-2 p-5 text-left shadow-sm transition hover:-translate-y-1"
                    style={{
                      borderColor:
                        theme === item.id ? "var(--primary)" : "var(--border)",
                      backgroundColor:
                        theme === item.id ? item.light : "var(--card)",
                      color:
                        item.id === "dark" && theme === "dark"
                          ? "#fff"
                          : "var(--foreground)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="h-11 w-11 rounded-xl shadow-sm"
                        style={{ backgroundColor: item.color }}
                      />

                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-white"
                        style={{
                          backgroundColor:
                            theme === item.id
                              ? "var(--primary)"
                              : "var(--border)",
                        }}
                      >
                        {theme === item.id ? "✓" : ""}
                      </span>
                    </div>

                    <h3 className="mt-4 font-black">{item.name}</h3>
                    <p className="mt-1 text-xs opacity-65">
                      {item.description}
                    </p>

                    {theme === item.id && (
                      <p
                        className="mt-3 text-xs font-bold"
                        style={{ color: "var(--primary)" }}
                      >
                        ✓ Currently Selected
                      </p>
                    )}
                  </button>
                ))}
              </section>
            )}

            {activeSection === "profile" && (
              <section
                className="max-w-3xl rounded-[28px] border p-5 shadow-sm sm:p-7"
                style={cardStyle}
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-bold">
                    Owner Name
                    <input
                      value={profile.ownerName}
                      onChange={(e) =>
                        setProfile({ ...profile, ownerName: e.target.value })
                      }
                      className="mt-2 w-full rounded-xl border px-4 py-3 font-normal outline-none"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--foreground)",
                      }}
                    />
                  </label>

                  <label className="text-sm font-bold">
                    Bakery Name
                    <input
                      value={profile.bakeryName}
                      onChange={(e) =>
                        setProfile({ ...profile, bakeryName: e.target.value })
                      }
                      className="mt-2 w-full rounded-xl border px-4 py-3 font-normal outline-none"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--foreground)",
                      }}
                    />
                  </label>

                  <label className="text-sm font-bold">
                    Email Address
                    <input
                      value={profile.email}
                      readOnly
                      className="mt-2 w-full cursor-not-allowed rounded-xl border px-4 py-3 font-normal opacity-70"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--foreground)",
                      }}
                    />
                  </label>

                  <label className="text-sm font-bold">
                    Phone Number
                    <input
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile({ ...profile, phone: e.target.value })
                      }
                      className="mt-2 w-full rounded-xl border px-4 py-3 font-normal outline-none"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--foreground)",
                      }}
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleSaveProfile}
                  disabled={savingProfile}
                  className="mt-6 rounded-xl px-6 py-3 text-sm font-bold text-white disabled:opacity-60"
                  style={{ backgroundColor: "var(--primary)" }}
                >
                  {savingProfile ? "Saving..." : "Save Profile"}
                </button>

                <p className="mt-3 text-xs opacity-60">
                  Email address is managed by your sign-in account and cannot be edited here.
                </p>
              </section>
            )}

            {activeSection === "security" && (
              <section className="max-w-3xl space-y-5">
                <div
                  className="rounded-[26px] border p-5 sm:p-6"
                  style={cardStyle}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🟢</span>
                    <div>
                      <h3 className="font-black">Account Active</h3>
                      <p className="mt-1 text-xs opacity-65">
                        You are currently logged in.
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-5 rounded-xl p-4"
                    style={{ backgroundColor: "var(--surface)" }}
                  >
                    <p className="text-xs font-bold uppercase tracking-wide opacity-55">
                      Registered Email
                    </p>
                    <p className="mt-2 break-all font-semibold">
                      {profile.email}
                    </p>
                  </div>
                </div>

                <div
                  className="rounded-[26px] border p-5 sm:p-6"
                  style={cardStyle}
                >
                  <h3 className="text-lg font-black">Change Password</h3>
                  <p className="mt-1 text-sm opacity-65">
                    Verify your current password before choosing a new password.
                  </p>

                  <label className="mt-5 block text-sm font-bold">
                    Current Password
                    <input
                      type="password"
                      autoComplete="current-password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="mt-2 w-full rounded-xl border px-4 py-3 font-normal outline-none"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--foreground)",
                      }}
                    />
                  </label>

                  <label className="mt-4 block text-sm font-bold">
                    New Password
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="mt-2 w-full rounded-xl border px-4 py-3 font-normal outline-none"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--foreground)",
                      }}
                    />
                  </label>

                  <label className="mt-4 block text-sm font-bold">
                    Confirm New Password
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="mt-2 w-full rounded-xl border px-4 py-3 font-normal outline-none"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--foreground)",
                      }}
                    />
                  </label>

                  <p className="mt-3 text-xs opacity-60">
                    Password must contain at least 8 characters.
                  </p>

                  <button
                    type="button"
                    onClick={handleChangePassword}
                    disabled={
                      changingPassword ||
                      !currentPassword ||
                      !password ||
                      !confirmPassword
                    }
                    className="mt-4 rounded-xl px-6 py-3 text-sm font-bold text-white disabled:opacity-50"
                    style={{ backgroundColor: "var(--primary)" }}
                  >
                    {changingPassword ? "Updating..." : "Update Password"}
                  </button>
                </div>

                <div className="rounded-[26px] border border-red-200 bg-red-50 p-5 sm:p-6">
                  <h3 className="font-black text-red-800">Logout</h3>
                  <p className="mt-1 text-sm text-red-700/75">
                    Sign out from this device.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowLogoutConfirm(true)}
                    className="mt-4 rounded-xl bg-red-700 px-6 py-3 text-sm font-bold text-white hover:bg-red-800"
                  >
                    Logout →
                  </button>
                </div>
              </section>
            )}

            {activeSection === "language" && (
              <section
                className="max-w-3xl rounded-[28px] border p-5 shadow-sm sm:p-7"
                style={cardStyle}
              >
                <h3 className="text-lg font-black">Select Your Language</h3>
                <p className="mt-1 text-sm opacity-65">
                  Your choice is saved on this device and applied across the website.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {(
                    [
                      { id: "en", name: "English", native: "English" },
                      { id: "kn", name: "Kannada", native: "ಕನ್ನಡ" },
                      { id: "hi", name: "Hindi", native: "हिन्दी" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLanguage(item.id)}
                      aria-pressed={language === item.id}
                      className="rounded-2xl border-2 p-5 text-left transition"
                      style={{
                        borderColor:
                          language === item.id
                            ? "var(--primary)"
                            : "var(--border)",
                        backgroundColor:
                          language === item.id
                            ? "var(--surface)"
                            : "var(--card)",
                      }}
                    >
                      <span className="text-2xl">
                        {language === item.id ? "✓" : "○"}
                      </span>
                      <h4 className="mt-3 font-black">{item.name}</h4>
                      <p className="mt-1 text-sm opacity-70">{item.native}</p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {activeSection === "date" && (
              <section
                className="max-w-3xl rounded-[28px] border p-5 shadow-sm sm:p-7"
                style={cardStyle}
              >
                <div className="grid gap-6 sm:grid-cols-2">
                  <label className="text-sm font-bold">
                    Date Format
                    <select
                      value={dateFormat}
                      onChange={(e) => saveDateFormat(e.target.value)}
                      className="mt-2 w-full rounded-xl border px-4 py-3 font-normal"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--foreground)",
                      }}
                    >
                      <option value="DD/MM/YYYY">DD/MM/YYYY (04/12/2026)</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY (12/04/2026)</option>
                    </select>
                  </label>

                  <label className="text-sm font-bold">
                    Time Format
                    <select
                      value={timeFormat}
                      onChange={(e) => saveTimeFormat(e.target.value)}
                      className="mt-2 w-full rounded-xl border px-4 py-3 font-normal"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--foreground)",
                      }}
                    >
                      <option value="12">12-hour (6:30 PM)</option>
                      <option value="24">24-hour (18:30)</option>
                    </select>
                  </label>
                </div>

                <div
                  className="mt-6 rounded-2xl p-5"
                  style={{ backgroundColor: "var(--surface)" }}
                >
                  <p className="text-xs font-bold uppercase tracking-wide opacity-55">
                    Time Zone
                  </p>
                  <p className="mt-2 font-black">India Standard Time (IST)</p>
                  <p className="mt-1 text-xs opacity-65">
                    Asia/Kolkata · UTC +05:30
                  </p>
                </div>

                <p className="mt-4 text-xs opacity-60">
                  These preferences are saved on this device. Applying them to date displays across every page may require updating those pages separately.
                </p>
              </section>
            )}

            {activeSection === "backup" && (
              <section className="max-w-3xl space-y-4">
                <div
                  className="rounded-[26px] border p-5 sm:p-6"
                  style={cardStyle}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-3xl">⬇️</span>
                    <div>
                      <h3 className="font-black">Export Bakery Data</h3>
                      <p className="mt-1 text-sm opacity-65">
                        Download orders, products, customers and expenses currently saved in this browser as a JSON backup.
                      </p>
                      <button
                        type="button"
                        onClick={exportBakeryData}
                        className="mt-4 rounded-xl px-5 py-3 text-sm font-bold text-white"
                        style={{ backgroundColor: "var(--primary)" }}
                      >
                        Download Backup
                      </button>
                    </div>
                  </div>
                </div>

                <div
                  className="rounded-[26px] border p-5 sm:p-6"
                  style={cardStyle}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-3xl">📊</span>
                    <div>
                      <h3 className="font-black">Download Reports</h3>
                      <p className="mt-1 text-sm opacity-65">
                        Download a CSV summary showing saved records and financial totals for your bakery.
                      </p>
                      <button
                        type="button"
                        onClick={downloadReport}
                        className="mt-4 rounded-xl border px-5 py-3 text-sm font-bold"
                        style={{
                          borderColor: "var(--border)",
                          backgroundColor: "var(--surface)",
                        }}
                      >
                        Download Data Summary
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                  <strong>Important:</strong> This export includes data saved in this browser only. It is not a cloud backup, and it does not include your Supabase account password or private login credentials. Keep the downloaded file somewhere safe.
                </div>
              </section>
            )}

            {activeSection === "guide" && (
              <section className="max-w-4xl space-y-5">
                <div
                  className="rounded-[26px] border p-5 sm:p-7"
                  style={cardStyle}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🎬</span>
                    <div>
                      <h3 className="text-lg font-black">
                        BakeSmart Video Tutorial
                      </h3>
                      <p className="mt-1 text-sm opacity-65">
                        A guided video can be added here when you are ready.
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-5 flex min-h-52 flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--surface)",
                    }}
                  >
                    <span className="text-4xl">▶</span>
                    <p className="mt-3 font-black">
                      Your tutorial video will appear here
                    </p>
                    <p className="mt-1 max-w-md text-sm opacity-65">
                      Add your video link below when it is uploaded to a video hosting service.
                    </p>

                    <input
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="Paste your video URL (optional)"
                      className="mt-4 w-full max-w-lg rounded-xl border px-4 py-3 text-sm outline-none"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--card)",
                        color: "var(--foreground)",
                      }}
                    />

                    {videoUrl.trim() && (
                      <a
                        href={videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 text-sm font-bold underline"
                        style={{ color: "var(--primary)" }}
                      >
                        Open video link ↗
                      </a>
                    )}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    "Dashboard overview",
                    "Managing Orders",
                    "Products & Customers",
                    "Calculators and Costing",
                    "Expenses and Reports",
                    "Using the Calendar",
                  ].map((title, index) => (
                    <div
                      key={title}
                      className="rounded-2xl border p-4"
                      style={cardStyle}
                    >
                      <p className="text-xs font-bold opacity-50">
                        TUTORIAL {String(index + 1).padStart(2, "0")}
                      </p>
                      <h4 className="mt-2 font-bold">{title}</h4>
                      <p className="mt-1 text-xs opacity-60">
                        Video guide coming soon.
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <footer
          className="mt-8 rounded-[24px] border p-5 text-center"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
          }}
        >
          <p
            className="text-sm font-black"
            style={{ color: "var(--primary)" }}
          >
            BakeSmart Tools
          </p>
          <p className="mt-1 text-xs opacity-60">
            Your complete bakery management workspace.
          </p>
        </footer>
      </div>

      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowLogoutConfirm(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="w-full max-w-md rounded-[26px] border p-6 shadow-2xl"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              color: "var(--foreground)",
            }}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-2xl">
              ↪
            </div>

            <h2 id="logout-title" className="mt-4 text-xl font-black">
              Confirm Logout
            </h2>

            <p className="mt-2 text-sm opacity-70">
              Are you sure you want to sign out of BakeSmart Tools?
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="rounded-xl border px-5 py-3 text-sm font-bold"
                style={{ borderColor: "var(--border)" }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
              >
                {loggingOut ? "Signing out..." : "Yes, Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}