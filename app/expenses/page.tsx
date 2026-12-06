"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../lib/LanguageProvider";
import {
  loadBakeryRecords,
  saveBakeryRecord,
  deleteBakeryRecord,
} from "../lib/bakesmart-data";

type Expense = {
  id: number;
  category: string;
  amount: string;
  date: string;
  notes: string;
};

export default function ExpensesPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  /* =====================================================
     LOAD EXPENSES FROM SUPABASE + MIGRATE OLD DATA
  ===================================================== */

  useEffect(() => {
    let mounted = true;

    async function loadExpenses() {
      try {
        setLoading(true);
        setErrorMessage("");

        const cloudExpenses =
          await loadBakeryRecords<Expense>("bakesmart_expenses");

        const savedLocal = localStorage.getItem(
          "bakesmart-expenses",
        );

        let localExpenses: Expense[] = [];

        if (savedLocal) {
          try {
            const parsed = JSON.parse(savedLocal);

            if (Array.isArray(parsed)) {
              localExpenses = parsed.filter(
                (item): item is Expense =>
                  item &&
                  typeof item.id === "number" &&
                  typeof item.category === "string",
              );
            }
          } catch {
            console.warn("Old expense data could not be read.");
          }
        }

        const cloudIds = new Set(
          cloudExpenses.map((expense) => expense.id),
        );

        const missingExpenses = localExpenses.filter(
          (expense) => !cloudIds.has(expense.id),
        );

        // Upload only records that are missing from Supabase.
        for (const expense of missingExpenses) {
          await saveBakeryRecord(
            "bakesmart_expenses",
            expense,
          );
        }

        const mergedExpenses = [
          ...cloudExpenses,
          ...missingExpenses,
        ];

        if (mounted) {
          setExpenses(mergedExpenses);
        }
      } catch (error) {
        console.error("Expense loading error:", error);

        if (mounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load expenses.",
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadExpenses();

    return () => {
      mounted = false;
    };
  }, []);

  /* =====================================================
     ADD EXPENSE TO SUPABASE
  ===================================================== */

  async function addExpense() {
    if (
      !category.trim() ||
      !amount.trim() ||
      !date
    ) {
      alert(t("fillRequired"));
      return;
    }

    if (saving || loading) return;

    const newExpense: Expense = {
      id: Date.now(),
      category: category.trim(),
      amount: amount.trim(),
      date,
      notes: notes.trim(),
    };

    try {
      setSaving(true);
      setErrorMessage("");

      await saveBakeryRecord(
        "bakesmart_expenses",
        newExpense,
      );

      setExpenses((previous) => [
        newExpense,
        ...previous,
      ]);

      setCategory("");
      setAmount("");
      setDate("");
      setNotes("");

      alert(t("expenseSaved"));
    } catch (error) {
      console.error("Expense save error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to save expense.",
      );
    } finally {
      setSaving(false);
    }
  }

  /* =====================================================
     DELETE EXPENSE FROM SUPABASE
  ===================================================== */

  async function deleteExpense(id: number) {
    try {
      setErrorMessage("");

      await deleteBakeryRecord(
        "bakesmart_expenses",
        id,
      );

      setExpenses((previous) =>
        previous.filter((expense) => expense.id !== id),
      );
    } catch (error) {
      console.error("Expense delete error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete expense.",
      );
    }
  }

  /* =====================================================
     SEARCH
  ===================================================== */

  const filteredExpenses = expenses.filter((expense) => {
    const text = `${expense.category} ${expense.amount} ${expense.date} ${expense.notes}`;

    return text
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  /* =====================================================
     CALCULATIONS
  ===================================================== */

  const totalExpenses = expenses.reduce(
    (total, expense) =>
      total + Number(expense.amount || 0),
    0,
  );

  const averageExpense =
    expenses.length > 0
      ? totalExpenses / expenses.length
      : 0;

  const highestExpense =
    expenses.length > 0
      ? Math.max(
          ...expenses.map((expense) =>
            Number(expense.amount || 0),
          ),
        )
      : 0;

  /* =====================================================
     MENU
  ===================================================== */

  const menuItems = [
    {
      name: "Dashboard",
      label: t("dashboard"),
      icon: "⌂",
      path: "/",
    },
    {
      name: "Orders",
      label: t("orders"),
      icon: "▣",
      path: "/orders",
    },
    {
      name: "Products",
      label: t("products"),
      icon: "◆",
      path: "/products",
    },
    {
      name: "Customers",
      label: t("customers"),
      icon: "♙",
      path: "/customers",
    },
    {
      name: "Tools",
      label: t("tools"),
      icon: "⌁",
      path: "/tools",
    },
    {
      name: "Expenses",
      label: t("expenses"),
      icon: "₹",
      path: "/expenses",
    },
    {
      name: "Reports",
      label: t("reports"),
      icon: "▥",
      path: "/reports",
    },
    {
      name: "Calendar",
      label: "Calendar",
      icon: "▣",
      path: "/calendar",
    },
    {
      name: "Settings",
      label: "Settings",
      icon: "⚙",
      path: "/settings",
    },
  ];

  const activeTab = "Expenses";

  const activeLabel =
    menuItems.find(
      (item) => item.name === activeTab,
    )?.label || t("expenses");

  function handleNavigation(item: string) {
    const selected = menuItems.find(
      (menuItem) => menuItem.name === item,
    );

    if (!selected) return;

    setMobileMenuOpen(false);
    router.push(selected.path);
  }

  function formatCurrency(value: number) {
    return `₹${value.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  }

  return (
    <main className="min-h-screen bg-[#f8f5f1] text-[#242321]">
      <div className="flex min-h-screen">

        {/* DESKTOP SIDEBAR */}

        <aside className="fixed left-0 top-0 hidden h-screen w-[250px] border-r border-[#e7e0d8] bg-white md:flex md:flex-col">

          <div className="px-6 py-7">

            <div className="text-2xl font-black tracking-tight">
              Bake
              <span className="text-[#a95735]">
                Smart
              </span>
            </div>

            <div className="mt-1 text-xs font-medium text-gray-500">
              {t("tools")}
            </div>

          </div>

          <nav className="flex-1 px-4">

            <div className="space-y-2">

              {menuItems.map((item) => {
                const active = activeTab === item.name;

                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavigation(item.name)}
                    className={`group flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition-all ${
                      active
                        ? "bg-[#242321] text-white shadow-md"
                        : "text-gray-600 hover:bg-[#f5f1ec] hover:text-[#242321]"
                    }`}
                  >

                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl text-base ${
                        active
                          ? "bg-white/10"
                          : "bg-[#f5f1ec]"
                      }`}
                    >
                      {item.icon}
                    </span>

                    <span>{item.label}</span>

                  </button>
                );
              })}

            </div>

          </nav>

          <div className="m-4 rounded-3xl bg-[#f7eee7] p-4">

            <div className="text-xs font-bold uppercase tracking-wider text-[#a95735]">
              {t("yourBakery")}
            </div>

            <div className="mt-2 text-sm font-bold">
              {t("myBakery")}
            </div>

            <div className="mt-1 text-xs leading-5 text-gray-500">
              {t("manageBakery")}
            </div>

          </div>

        </aside>

        {/* MAIN SECTION */}

        <section className="flex-1 md:ml-[250px]">

          {/* MOBILE HEADER */}

          <header className="sticky top-0 z-30 border-b border-[#e7e0d8] bg-white/95 backdrop-blur md:hidden">

            <div className="flex items-center justify-between px-4 py-4">

              <div>

                <div className="text-xl font-black tracking-tight">
                  Bake
                  <span className="text-[#a95735]">
                    Smart
                  </span>
                </div>

                <div className="mt-0.5 text-[11px] font-medium text-gray-500">
                  {activeLabel}
                </div>

              </div>

              <div className="flex items-center gap-2">

                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(
                      e.target.value as "en" | "kn" | "hi",
                    )
                  }
                  className="rounded-xl border border-[#e7e0d8] bg-white px-2 py-2 text-xs font-bold outline-none"
                >

                  <option value="en">EN</option>
                  <option value="kn">ಕನ್ನಡ</option>
                  <option value="hi">हिंदी</option>

                </select>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#242321] text-lg text-white shadow-sm"
                  aria-label="Open menu"
                >
                  ☰
                </button>

              </div>

            </div>

          </header>

          {/* MOBILE DRAWER */}

          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 md:hidden">

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="absolute inset-0 bg-black/30"
                aria-label="Close menu"
              />

              <aside className="absolute right-0 top-0 h-full w-[min(88vw,350px)] overflow-y-auto bg-white p-5 shadow-2xl">

                <div className="flex items-center justify-between">

                  <div>

                    <div className="text-xl font-black">
                      Bake
                      <span className="text-[#a95735]">
                        Smart
                      </span>
                    </div>

                    <div className="mt-1 text-xs text-gray-500">
                      {t("tools")}
                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f1ec] text-xl"
                    aria-label="Close menu"
                  >
                    ×
                  </button>

                </div>

                <div className="mt-7 space-y-2">

                  {menuItems.map((item) => {
                    const active = activeTab === item.name;

                    return (
                      <button
                        key={item.path}
                        onClick={() => handleNavigation(item.name)}
                        className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition ${
                          active
                            ? "bg-[#242321] text-white"
                            : "text-gray-600 hover:bg-[#f5f1ec]"
                        }`}
                      >

                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                            active
                              ? "bg-white/10"
                              : "bg-[#f5f1ec]"
                          }`}
                        >
                          {item.icon}
                        </span>

                        <span>{item.label}</span>

                      </button>
                    );
                  })}

                </div>

                <div className="mt-6 rounded-3xl bg-[#f7eee7] p-4">

                  <div className="text-xs font-bold uppercase tracking-wider text-[#a95735]">
                    {t("yourBakery")}
                  </div>

                  <div className="mt-2 text-sm font-bold">
                    {t("myBakery")}
                  </div>

                  <div className="mt-1 text-xs leading-5 text-gray-500">
                    {t("manageBakery")}
                  </div>

                </div>

              </aside>

            </div>
          )}

          {/* CONTENT */}

          <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-6 lg:px-8 lg:py-9">

            {/* DESKTOP TOP HEADER */}

            <div className="mb-8 hidden items-start justify-between md:flex">

              <div>

                <div className="flex items-center gap-2 text-sm font-bold text-[#a95735]">
                  <span>✦</span>
                  <span>{t("welcomeBack")}</span>
                </div>

                <h1 className="mt-2 text-4xl font-black tracking-tight">
                  {activeLabel}
                </h1>

                <p className="mt-2 max-w-xl text-sm text-gray-500">
                  {t("manageExpenses")}
                </p>

              </div>

              <div className="flex items-center gap-3">

                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(
                      e.target.value as "en" | "kn" | "hi",
                    )
                  }
                  className="rounded-2xl border border-[#e7e0d8] bg-white px-4 py-3 text-sm font-semibold shadow-sm outline-none"
                >

                  <option value="en">English</option>
                  <option value="kn">ಕನ್ನಡ</option>
                  <option value="hi">हिन्दी</option>

                </select>

                <button
                  onClick={() => router.push("/reports")}
                  className="rounded-2xl bg-[#242321] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
                >
                  {t("viewReports")} →
                </button>

              </div>

            </div>

            {/* MOBILE TITLE */}

            <div className="mb-5 md:hidden">

              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#a95735]">
                <span>✦</span>
                <span>{t("expenses")}</span>
              </div>

              <h1 className="mt-2 text-3xl font-black tracking-tight">
                {activeLabel}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {t("manageExpenses")}
              </p>

            </div>

            {/* HERO */}

            <div className="overflow-hidden rounded-[30px] bg-[#242321] p-6 text-white shadow-lg sm:p-8">

              <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">

                <div>

                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#d99b70]" />
                    BakeSmart Tools
                  </div>

                  <h2 className="mt-4 max-w-2xl text-2xl font-black leading-tight sm:text-3xl">
                    {t("manageExpenses")}
                  </h2>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-white/50">
                    {t("manageExpenses")}
                  </p>

                </div>

                <button
                  onClick={() =>
                    document
                      .getElementById("add-expense")
                      ?.scrollIntoView({
                        behavior: "smooth",
                      })
                  }
                  className="w-full rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-[#242321] transition hover:bg-[#f5f1ec] sm:w-auto"
                >
                  + {t("addExpense")}
                </button>

              </div>

            </div>

            {/* ERROR MESSAGE */}

            {errorMessage && (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {errorMessage}
              </div>
            )}

            {/* EXPENSE STATS */}

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">

              <StatCard
                title={t("totalExpenses")}
                value={formatCurrency(totalExpenses)}
                subtitle={`${expenses.length} ${t("expenses")}`}
                icon="₹"
                accent="brown"
              />

              <StatCard
                title={t("expenses")}
                value={expenses.length.toString()}
                subtitle="Recorded expenses"
                icon="▣"
                accent="dark"
              />

              <StatCard
                title="Average"
                value={formatCurrency(averageExpense)}
                subtitle="Average expense"
                icon="↗"
                accent="gold"
              />

              <StatCard
                title="Highest"
                value={formatCurrency(highestExpense)}
                subtitle="Highest expense"
                icon="!"
                accent="green"
              />

            </div>

            {/* ADD EXPENSE + INFO */}

            <div
              id="add-expense"
              className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]"
            >

              {/* ADD EXPENSE */}

              <section className="rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6">

                <div className="flex items-start justify-between">

                  <div>

                    <div className="text-xl font-black">
                      {t("addExpense")}
                    </div>

                    <p className="mt-1 text-xs text-gray-400">
                      {t("manageExpenses")}
                    </p>

                  </div>

                  <div className="rounded-xl bg-[#f7eee7] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#a95735]">
                    Expense
                  </div>

                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">

                  {/* CATEGORY */}

                  <div>

                    <label className="mb-2 block text-sm font-bold text-[#242321]">
                      {t("expenseCategory")}
                    </label>

                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-2xl border border-[#e7e0d8] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#242321] focus:ring-1 focus:ring-[#242321]"
                    >

                      <option value="">
                        {t("selectCategory")}
                      </option>

                      <option value="Ingredients">
                        {t("ingredients")}
                      </option>

                      <option value="Packaging">
                        {t("packaging")}
                      </option>

                      <option value="Electricity">
                        {t("electricity")}
                      </option>

                      <option value="Delivery">
                        {t("delivery")}
                      </option>

                      <option value="Equipment">
                        {t("equipment")}
                      </option>

                      <option value="Other">
                        {t("other")}
                      </option>

                    </select>

                  </div>

                  {/* AMOUNT */}

                  <div>

                    <label className="mb-2 block text-sm font-bold text-[#242321]">
                      {t("amount")}
                    </label>

                    <div className="relative">

                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">
                        ₹
                      </span>

                      <input
                        type="number"
                        min="0"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0"
                        className="w-full rounded-2xl border border-[#e7e0d8] bg-white py-3.5 pl-9 pr-4 text-sm outline-none transition focus:border-[#242321] focus:ring-1 focus:ring-[#242321]"
                      />

                    </div>

                  </div>

                  {/* DATE */}

                  <div>

                    <label className="mb-2 block text-sm font-bold text-[#242321]">
                      {t("date")}
                    </label>

                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-2xl border border-[#e7e0d8] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#242321] focus:ring-1 focus:ring-[#242321]"
                    />

                  </div>

                  {/* NOTES */}

                  <div>

                    <label className="mb-2 block text-sm font-bold text-[#242321]">
                      {t("notes")}
                    </label>

                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t("optionalNotes")}
                      className="w-full rounded-2xl border border-[#e7e0d8] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#242321] focus:ring-1 focus:ring-[#242321]"
                    />

                  </div>

                </div>

                <button
                  onClick={addExpense}
                  disabled={saving || loading}
                  className="mt-5 rounded-2xl bg-[#242321] px-5 py-3.5 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : `+ ${t("saveExpense")}`}
                </button>

              </section>

              {/* DARK INFO CARD */}

              <div className="rounded-[30px] bg-[#242321] p-6 text-white shadow-sm sm:p-7">

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-lg">
                  ₹
                </div>

                <div className="mt-5 text-xs font-bold uppercase tracking-wider text-white/40">
                  BakeSmart Tools
                </div>

                <h2 className="mt-3 text-2xl font-black leading-tight">
                  {t("totalExpenses")}
                </h2>

                <div className="mt-4 text-4xl font-black">
                  {formatCurrency(totalExpenses)}
                </div>

                <p className="mt-3 text-sm leading-6 text-white/50">
                  Track your bakery spending and keep your business numbers organized.
                </p>

                <button
                  onClick={() => router.push("/reports")}
                  className="mt-6 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#242321] transition hover:bg-[#f5f1ec]"
                >
                  {t("viewReports")} →
                </button>

              </div>

            </div>

            {/* SEARCH + EXPENSE LIST */}

            <section className="mt-5 rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6">

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>

                  <div className="text-xl font-black">
                    {t("expenseList")}
                  </div>

                  <p className="mt-1 text-xs text-gray-400">
                    {filteredExpenses.length} {t("expenses")}
                  </p>

                </div>

                <div className="w-full sm:w-[320px]">

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("searchExpenses")}
                    className="w-full rounded-2xl border border-[#e7e0d8] bg-[#fbfaf8] px-4 py-3 text-sm outline-none transition focus:border-[#242321] focus:bg-white"
                  />

                </div>

              </div>

              <div className="mt-5">

                {loading ? (

                  <div className="rounded-[24px] bg-[#f8f5f1] p-8 text-center text-sm font-semibold text-gray-500">
                    Loading expenses...
                  </div>

                ) : filteredExpenses.length === 0 ? (

                  <div className="rounded-[24px] bg-[#f8f5f1] p-8 text-center sm:p-10">

                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                      ₹
                    </div>

                    <p className="mt-4 text-sm font-black">
                      {t("noExpensesYet")}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {t("addFirstExpense")}
                    </p>

                    <button
                      onClick={() =>
                        document
                          .getElementById("add-expense")
                          ?.scrollIntoView({
                            behavior: "smooth",
                          })
                      }
                      className="mt-4 rounded-xl bg-[#242321] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      + {t("addExpense")}
                    </button>

                  </div>

                ) : (

                  <div className="space-y-3">

                    {filteredExpenses.map((expense) => (

                      <div
                        key={expense.id}
                        className="flex flex-col gap-4 rounded-[24px] border border-[#eee8e2] bg-[#fbfaf8] p-4 transition hover:bg-white sm:flex-row sm:items-center sm:justify-between"
                      >

                        <div className="flex min-w-0 items-center gap-3">

                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f5eee8] text-base font-black text-[#a95735]">
                            ₹
                          </div>

                          <div className="min-w-0">

                            <p className="truncate text-sm font-black">
                              {expense.category}
                            </p>

                            <p className="mt-1 truncate text-xs text-gray-400">
                              {expense.date}
                              {expense.notes
                                ? ` • ${expense.notes}`
                                : ""}
                            </p>

                          </div>

                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">

                          <div className="text-left sm:text-right">

                            <p className="text-sm font-black">
                              {formatCurrency(
                                Number(expense.amount),
                              )}
                            </p>

                            <p className="mt-1 text-[11px] text-gray-400">
                              Expense
                            </p>

                          </div>

                          <button
                            onClick={() => deleteExpense(expense.id)}
                            className="rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-500 transition hover:bg-red-50"
                          >
                            {t("delete")}
                          </button>

                        </div>

                      </div>

                    ))}

                  </div>

                )}

              </div>

            </section>

            {/* BOTTOM SUMMARY */}

            <div className="mt-5 grid gap-5 md:grid-cols-2">

              <div className="rounded-[30px] bg-[#f7eee7] p-6">

                <div className="flex items-center justify-between">

                  <div>

                    <div className="text-xs font-bold uppercase tracking-wider text-[#a95735]">
                      Total Expenses
                    </div>

                    <div className="mt-3 text-3xl font-black">
                      {formatCurrency(totalExpenses)}
                    </div>

                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-[#a95735]">
                    ₹
                  </div>

                </div>

                <p className="mt-3 text-xs text-gray-500">
                  Total recorded bakery expenses
                </p>

              </div>

              <div className="rounded-[30px] border border-[#eadfd6] bg-white p-6">

                <div className="flex items-center justify-between">

                  <div>

                    <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      Highest Expense
                    </div>

                    <div className="mt-3 text-3xl font-black">
                      {formatCurrency(highestExpense)}
                    </div>

                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7eee7] text-xl text-[#a95735]">
                    ↗
                  </div>

                </div>

                <p className="mt-3 text-xs text-gray-400">
                  Largest single recorded expense
                </p>

              </div>

            </div>

            <div className="h-8 md:hidden" />

          </div>

        </section>
      </div>
    </main>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  title,
  value,
  subtitle,
  icon,
  accent,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: string;
  accent: "brown" | "dark" | "gold" | "green";
}) {
  const accentClasses = {
    brown: "bg-[#f7eee7] text-[#a95735]",
    dark: "bg-[#f3f1ed] text-[#242321]",
    gold: "bg-[#fff4df] text-[#a96b19]",
    green: "bg-[#edf5ef] text-[#39734c]",
  };

  return (
    <div className="rounded-[26px] border border-[#eadfd6] bg-white p-4 shadow-sm sm:p-5">

      <div className="flex items-start justify-between gap-2">

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-2xl text-lg font-bold ${accentClasses[accent]}`}
        >
          {icon}
        </div>

        <span className="hidden text-[10px] font-bold uppercase tracking-wider text-gray-400 sm:block">
          {title}
        </span>

      </div>

      <div className="mt-4 text-xl font-black sm:text-2xl">
        {value}
      </div>

      <div className="mt-1 text-[11px] text-gray-400">
        {subtitle}
      </div>

    </div>
  );
}