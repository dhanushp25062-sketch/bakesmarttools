"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../lib/LanguageProvider";
import {
  loadBakeryRecords,
  saveBakeryRecord,
  deleteBakeryRecord,
} from "../lib/bakesmart-data";

type Customer = {
  id: number;
  name: string;
  phone: string;
  email: string;
  notes: string;
};

export default function CustomersPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  const [activeTab, setActiveTab] = useState("Customers");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // LOAD ONLY THE CURRENT ACCOUNT'S CUSTOMERS FROM SUPABASE
  useEffect(() => {
    let mounted = true;

    async function loadCustomers() {
      try {
        setLoading(true);
        setErrorMessage("");

        const cloudCustomers =
          await loadBakeryRecords<Customer>("bakesmart_customers");

        if (mounted) {
          setCustomers(
            cloudCustomers.sort((a, b) => b.id - a.id),
          );
        }
      } catch (error) {
        console.error("Customer loading error:", error);

        if (mounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to load customers.",
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadCustomers();

    return () => {
      mounted = false;
    };
  }, []);

  // ADD CUSTOMER TO THE CURRENT ACCOUNT
  async function addCustomer() {
    if (!name.trim() || !phone.trim()) {
      alert(t("fillRequired"));
      return;
    }

    if (saving) return;

    const newCustomer: Customer = {
      id: Date.now(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      notes: notes.trim(),
    };

    try {
      setSaving(true);
      setErrorMessage("");

      await saveBakeryRecord(
        "bakesmart_customers",
        newCustomer,
      );

      setCustomers((previous) => [
        newCustomer,
        ...previous,
      ]);

      setName("");
      setPhone("");
      setEmail("");
      setNotes("");

      alert(t("customerSaved"));
    } catch (error) {
      console.error("Customer save error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to save customer.",
      );
    } finally {
      setSaving(false);
    }
  }

  // DELETE CUSTOMER FROM THE CURRENT ACCOUNT
  async function deleteCustomer(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer?",
    );

    if (!confirmed) return;

    try {
      setErrorMessage("");

      await deleteBakeryRecord(
        "bakesmart_customers",
        id,
      );

      setCustomers((previous) =>
        previous.filter((customer) => customer.id !== id),
      );
    } catch (error) {
      console.error("Customer delete error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete customer.",
      );
    }
  }

  const filteredCustomers = customers.filter((customer) => {
    const text = search.toLowerCase().trim();

    return (
      customer.name.toLowerCase().includes(text) ||
      customer.phone.toLowerCase().includes(text) ||
      customer.email.toLowerCase().includes(text)
    );
  });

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

  function goToPage(itemName: string) {
    const item = menuItems.find(
      (menuItem) => menuItem.name === itemName,
    );

    if (!item) return;

    setActiveTab(item.name);
    setMobileMenuOpen(false);
    router.push(item.path);
  }

  const activeLabel =
    menuItems.find(
      (item) => item.name === activeTab,
    )?.label || t("customers");

  return (
    <main className="min-h-screen bg-[#f8f5f1] text-[#242321]">
      <div className="flex min-h-screen">

        {/* DESKTOP SIDEBAR */}

        <aside className="fixed left-0 top-0 hidden h-screen w-[250px] border-r border-[#e7e0d8] bg-white md:flex md:flex-col">

          <div className="px-6 py-7">
            <div className="text-2xl font-black tracking-tight">
              Bake<span className="text-[#a95735]">Smart</span>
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
                    onClick={() => goToPage(item.name)}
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
                  Bake<span className="text-[#a95735]">Smart</span>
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
                      Bake<span className="text-[#a95735]">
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
                        onClick={() => goToPage(item.name)}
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
                  {t("manageCustomers")}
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
                  onClick={() => {
                    document
                      .getElementById("add-customer")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="rounded-2xl bg-[#242321] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
                >
                  + {t("addCustomer")}
                </button>
              </div>
            </div>

            {/* MOBILE TITLE */}

            <div className="mb-5 md:hidden">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#a95735]">
                <span>✦</span>
                <span>{t("customers")}</span>
              </div>

              <h1 className="mt-2 text-3xl font-black tracking-tight">
                {activeLabel}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {t("manageCustomers")}
              </p>
            </div>

            {/* HERO CARD */}

            <div className="overflow-hidden rounded-[30px] bg-[#242321] p-6 text-white shadow-lg sm:p-8">
              <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">

                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#d99b70]" />
                    BakeSmart Tools
                  </div>

                  <h2 className="mt-4 max-w-2xl text-2xl font-black leading-tight sm:text-3xl">
                    {t("manageCustomers")}
                  </h2>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-white/50">
                    {t("savedCustomerDetails")}
                  </p>
                </div>

                <button
                  onClick={() => {
                    document
                      .getElementById("add-customer")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-full rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-[#242321] transition hover:bg-[#f5f1ec] sm:w-auto"
                >
                  + {t("addCustomer")}
                </button>
              </div>
            </div>

            {/* ERROR MESSAGE */}

            {errorMessage && (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {errorMessage}
              </div>
            )}

            {/* STATS */}

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
              <StatCard
                title={t("totalCustomers")}
                value={String(customers.length)}
                subtitle={t("savedCustomers")}
                icon="♙"
                accent="brown"
              />

              <StatCard
                title={t("savedCustomers")}
                value={String(filteredCustomers.length)}
                subtitle={t("customerList")}
                icon="⌕"
                accent="dark"
              />

              <StatCard
                title={t("customerList")}
                value={String(filteredCustomers.length)}
                subtitle={t("savedCustomerDetails")}
                icon="▣"
                accent="gold"
              />

              <StatCard
                title={t("customers")}
                value={String(customers.length)}
                subtitle={t("manageCustomers")}
                icon="✦"
                accent="green"
              />
            </div>

            {/* ADD CUSTOMER + DARK INFO */}

            <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">

              {/* ADD CUSTOMER */}

              <div
                id="add-customer"
                className="rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6"
              >
                <div>
                  <div className="text-xl font-black">
                    {t("addCustomer")}
                  </div>

                  <p className="mt-1 text-xs text-gray-400">
                    {t("addCustomerDetails")}
                  </p>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <CustomerInput
                    label={`${t("customerName")} *`}
                    value={name}
                    onChange={setName}
                    placeholder={t("customerName")}
                  />

                  <CustomerInput
                    label={`${t("phoneNumber")} *`}
                    value={phone}
                    onChange={setPhone}
                    placeholder={t("phoneNumber")}
                  />

                  <CustomerInput
                    label={t("email")}
                    value={email}
                    onChange={setEmail}
                    placeholder={t("email")}
                  />

                  <CustomerInput
                    label={t("notes")}
                    value={notes}
                    onChange={setNotes}
                    placeholder={t("notes")}
                  />
                </div>

                <button
                  onClick={addCustomer}
                  disabled={saving || loading}
                  className="mt-5 rounded-2xl bg-[#242321] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : `+ ${t("saveCustomer")}`}
                </button>
              </div>

              {/* DARK FEATURE CARD */}

              <div className="rounded-[30px] bg-[#242321] p-6 text-white shadow-sm sm:p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-lg">
                  ♙
                </div>

                <div className="mt-5 text-xs font-bold uppercase tracking-wider text-white/40">
                  {t("bakeSmartTools")}
                </div>

                <h2 className="mt-3 text-2xl font-black leading-tight">
                  {t("manageCustomers")}
                </h2>

                <p className="mt-3 text-sm leading-6 text-white/50">
                  {t("savedCustomerDetails")}
                </p>

                <button
                  onClick={() =>
                    document
                      .getElementById("customer-list")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="mt-6 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#242321] transition hover:bg-[#f5f1ec]"
                >
                  {t("customerList")} →
                </button>
              </div>
            </div>

            {/* CUSTOMER LIST */}

            <div
              id="customer-list"
              className="mt-5 rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="text-xl font-black">
                    {t("customerList")}
                  </div>

                  <p className="mt-1 text-xs text-gray-400">
                    {t("savedCustomerDetails")}
                  </p>
                </div>

                <div className="relative w-full md:max-w-sm">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    ⌕
                  </span>

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("searchCustomers")}
                    className="w-full rounded-2xl border border-[#e7e0d8] bg-[#f8f5f1] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#242321]"
                  />
                </div>
              </div>

              <div className="mt-5">
                {loading ? (
                  <div className="rounded-[24px] bg-[#f8f5f1] p-8 text-center text-sm font-semibold text-gray-500">
                    Loading customers...
                  </div>
                ) : filteredCustomers.length === 0 ? (
                  <div className="rounded-[24px] bg-[#f8f5f1] p-8 text-center sm:p-10">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                      ♙
                    </div>

                    <p className="mt-4 text-sm font-black">
                      {t("noCustomersYet")}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {t("createFirstCustomer")}
                    </p>

                    <button
                      onClick={() =>
                        document
                          .getElementById("add-customer")
                          ?.scrollIntoView({ behavior: "smooth" })
                      }
                      className="mt-4 rounded-xl bg-[#242321] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      + {t("addCustomer")}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredCustomers.map((customer) => (
                      <div
                        key={customer.id}
                        className="rounded-[24px] border border-[#eee8e2] bg-[#fbfaf8] p-4 transition hover:bg-white hover:shadow-sm"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f5eee8] font-black text-[#a95735]">
                              {customer.name.charAt(0).toUpperCase()}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-black">
                                {customer.name}
                              </p>

                              <p className="mt-1 text-xs text-gray-400">
                                {customer.phone}
                              </p>

                              {customer.email && (
                                <p className="mt-1 truncate text-xs text-gray-400">
                                  {customer.email}
                                </p>
                              )}

                              {customer.notes && (
                                <p className="mt-1 truncate text-xs text-gray-500">
                                  {customer.notes}
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={() => deleteCustomer(customer.id)}
                            className="rounded-xl border border-[#e7e0d8] px-4 py-2 text-xs font-bold text-gray-600 transition hover:bg-white hover:text-[#242321]"
                          >
                            {t("delete")}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="h-8 md:hidden" />
          </div>
        </section>
      </div>
    </main>
  );
}

/* STAT CARD */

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

/* CUSTOMER INPUT */

function CustomerInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-bold text-gray-600">
        {label}
      </label>

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-[#e7e0d8] bg-[#f8f5f1] px-4 py-3.5 text-sm outline-none transition focus:border-[#242321]"
      />
    </div>
  );
}