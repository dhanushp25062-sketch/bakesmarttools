"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../lib/LanguageProvider";
import { loadBakeryRecords } from "../lib/bakesmart-data";

type Order = {
  id: number;
  customerName?: string;
  phone?: string;
  product?: string;
  quantity?: string | number;
  total?: string | number;
  advance?: string | number;
  deliveryDate?: string;
  status?: string;
  totalAmount?: string | number;
  advancePaid?: string | number;
  deliveryPickupDate?: string;
  orderStatus?: string;
  notes?: string;
};

type Expense = {
  id: number;
  category?: string;
  amount?: string | number;
  date?: string;
  notes?: string;
};

export default function ReportsPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  const [orders, setOrders] = useState<Order[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  /* =====================================================
     LOAD DATA FROM SUPABASE
  ===================================================== */

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const [savedOrders, savedExpenses] =
          await Promise.all([
            loadBakeryRecords<Order>("bakesmart_orders"),
            loadBakeryRecords<Expense>("bakesmart_expenses"),
          ]);

        if (isMounted) {
          setOrders(savedOrders);
          setExpenses(savedExpenses);
        }
      } catch (error) {
        console.error("Reports data loading error:", error);

        if (isMounted) {
          alert(
            error instanceof Error
              ? error.message
              : "Unable to load reports data. Please try again.",
          );
        }
      }
    }

    loadData();

    const handleRefresh = () => {
      loadData();
    };

    window.addEventListener("focus", handleRefresh);
    window.addEventListener("storage", handleRefresh);

    return () => {
      isMounted = false;

      window.removeEventListener("focus", handleRefresh);
      window.removeEventListener("storage", handleRefresh);
    };
  }, []);

  /* =====================================================
     NUMBER / MONEY HELPERS
  ===================================================== */

  function getNumber(
    value: string | number | undefined | null,
  ) {
    if (
      value === undefined ||
      value === null ||
      value === ""
    ) {
      return 0;
    }

    if (typeof value === "number") {
      return Number.isFinite(value) ? value : 0;
    }

    const cleaned = String(value)
      .replace(/₹/g, "")
      .replace(/,/g, "")
      .trim();

    const number = Number(cleaned);

    return Number.isFinite(number) ? number : 0;
  }

  function formatMoney(value: number) {
    return `₹${value.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  }

  /* =====================================================
     ORDER FIELD HELPERS
  ===================================================== */

  function getOrderTotal(order: Order) {
    return getNumber(order.total ?? order.totalAmount);
  }

  function getOrderAdvance(order: Order) {
    return getNumber(order.advance ?? order.advancePaid);
  }

  function getOrderStatus(order: Order) {
    return (
      order.status ??
      order.orderStatus ??
      ""
    )
      .toString()
      .trim()
      .toLowerCase();
  }

  function getOrderDate(order: Order) {
    return order.deliveryDate ?? order.deliveryPickupDate ?? "";
  }

  /* =====================================================
     ORDER STATUS
  ===================================================== */

  function isCompleted(order: Order) {
    const status = getOrderStatus(order);

    return (
      status === "completed" ||
      status === "complete" ||
      status === "delivered" ||
      status === "deliverd" ||
      status === "done" ||
      status === "finished"
    );
  }

  function isCancelled(order: Order) {
    const status = getOrderStatus(order);

    return status === "cancelled" || status === "canceled";
  }

  function isPending(order: Order) {
    const status = getOrderStatus(order);

    return !isCompleted(order) && !isCancelled(order);
  }

  function getStatus(status?: string) {
    const value = (status || "").toLowerCase().trim();

    if (
      value === "completed" ||
      value === "complete" ||
      value === "delivered" ||
      value === "deliverd" ||
      value === "done" ||
      value === "finished"
    ) {
      return {
        label: t("completed"),
        className: "bg-[#edf5ef] text-[#39734c]",
      };
    }

    if (value === "pending") {
      return {
        label: t("pending"),
        className: "bg-[#fff4df] text-[#a96b19]",
      };
    }

    if (value === "cancelled" || value === "canceled") {
      return {
        label: t("cancelled"),
        className: "bg-[#fceeee] text-[#a94442]",
      };
    }

    return {
      label: status || "-",
      className: "bg-[#f3f1ed] text-[#242321]",
    };
  }

  /* =====================================================
     CALCULATIONS
  ===================================================== */

  const validOrders = orders.filter(
    (order) => !isCancelled(order),
  );

  const totalSales = validOrders.reduce(
    (sum, order) => sum + getOrderTotal(order),
    0,
  );

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + getNumber(expense.amount),
    0,
  );

  const totalOrders = validOrders.length;

  const completedOrders = validOrders.filter(
    (order) => isCompleted(order),
  ).length;

  const pendingOrders = validOrders.filter(
    (order) => isPending(order),
  ).length;

  const pendingPayments = validOrders.reduce(
    (sum, order) => {
      const total = getOrderTotal(order);
      const advance = getOrderAdvance(order);

      return sum + Math.max(0, total - advance);
    },
    0,
  );

  const profit = totalSales - totalExpenses;

  const profitPercentage =
    totalSales > 0
      ? (profit / totalSales) * 100
      : 0;

  const comparisonTotal = Math.max(
    totalSales,
    totalExpenses,
    1,
  );

  const salesBarWidth =
    totalSales > 0
      ? Math.min((totalSales / comparisonTotal) * 100, 100)
      : 0;

  const expenseBarWidth =
    totalExpenses > 0
      ? Math.min((totalExpenses / comparisonTotal) * 100, 100)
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

  function goToPage(path: string) {
    setMobileMenuOpen(false);
    router.push(path);
  }

  return (
    <main className="min-h-screen bg-[#f8f5f1] text-[#242321]">
      <div className="flex min-h-screen">

        {/* DESKTOP SIDEBAR */}

        <aside className="fixed left-0 top-0 hidden h-screen w-[250px] border-r border-[#e7e0d8] bg-white md:flex md:flex-col">
          <div className="px-6 py-7">
            <div className="text-2xl font-black tracking-tight">
              Bake
              <span className="text-[#a95735]">Smart</span>
            </div>

            <div className="mt-1 text-xs font-medium text-gray-500">
              {t("tools")}
            </div>
          </div>

          <nav className="flex-1 px-4">
            <div className="space-y-2">
              {menuItems.map((item) => {
                const active = item.name === "Reports";

                return (
                  <button
                    key={item.path}
                    onClick={() => goToPage(item.path)}
                    className={`group flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition-all ${
                      active
                        ? "bg-[#242321] text-white shadow-md"
                        : "text-gray-600 hover:bg-[#f5f1ec] hover:text-[#242321]"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl text-base ${
                        active ? "bg-white/10" : "bg-[#f5f1ec]"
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
                  <span className="text-[#a95735]">Smart</span>
                </div>

                <div className="mt-0.5 text-[11px] font-medium text-gray-500">
                  {t("reports")}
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
                >
                  ☰
                </button>
              </div>
            </div>
          </header>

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
                  {t("reports")}
                </h1>

                <p className="mt-2 max-w-xl text-sm text-gray-500">
                  {t("bakeryManagement")}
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
                  onClick={() => router.push("/orders")}
                  className="rounded-2xl bg-[#242321] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
                >
                  + {t("newOrder")}
                </button>
              </div>
            </div>

            {/* MOBILE TITLE */}

            <div className="mb-5 md:hidden">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#a95735]">
                <span>✦</span>
                <span>{t("reports")}</span>
              </div>

              <h1 className="mt-2 text-3xl font-black tracking-tight">
                {t("reports")}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {t("bakeryManagement")}
              </p>
            </div>

            {/* REPORT HERO */}

            <div className="overflow-hidden rounded-[30px] bg-[#242321] p-6 text-white shadow-lg sm:p-8">
              <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#d99b70]" />
                    BakeSmart Reports
                  </div>

                  <h2 className="mt-4 max-w-2xl text-2xl font-black leading-tight sm:text-3xl">
                    {t("reports")}
                  </h2>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-white/50">
                    {t("bakeryManagement")}
                  </p>
                </div>

                <div className="rounded-3xl bg-white/10 p-5 lg:min-w-[220px]">
                  <div className="text-xs font-semibold text-white/50">
                    {t("profit")}
                  </div>

                  <div
                    className={`mt-2 text-3xl font-black ${
                      profit >= 0
                        ? "text-[#f3c49f]"
                        : "text-red-300"
                    }`}
                  >
                    {formatMoney(profit)}
                  </div>

                  <div className="mt-1 text-xs text-white/40">
                    {profitPercentage.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>

            {/* STATS */}

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
              <StatCard
                title={t("totalSales")}
                value={formatMoney(totalSales)}
                subtitle={t("totalSales")}
                icon="₹"
                accent="brown"
              />

              <StatCard
                title={t("totalOrders")}
                value={totalOrders.toString()}
                subtitle={t("totalOrders")}
                icon="▣"
                accent="dark"
              />

              <StatCard
                title={t("totalExpenses")}
                value={formatMoney(totalExpenses)}
                subtitle={t("totalExpenses")}
                icon="−"
                accent="dark"
              />

              <StatCard
                title={t("pendingPayments")}
                value={formatMoney(pendingPayments)}
                subtitle={t("amountToCollect")}
                icon="!"
                accent="gold"
              />
            </div>

            {/* PERFORMANCE SECTION */}

            <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">

              {/* SALES / EXPENSES */}

              <div className="rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xl font-black">
                      {t("totalSales")}
                    </div>

                    <p className="mt-1 text-xs text-gray-400">
                      {t("totalSales")} vs {t("totalExpenses")}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f7eee7] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#a95735]">
                    Overview
                  </div>
                </div>

                <div className="mt-7 space-y-5">
                  <div>
                    <div className="mb-2 flex items-center justify-between text-xs font-bold">
                      <span className="text-gray-500">
                        {t("totalSales")}
                      </span>

                      <span>{formatMoney(totalSales)}</span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-[#eee9e3]">
                      <div
                        className="h-full rounded-full bg-[#a95735] transition-all"
                        style={{ width: `${salesBarWidth}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between text-xs font-bold">
                      <span className="text-gray-500">
                        {t("totalExpenses")}
                      </span>

                      <span>{formatMoney(totalExpenses)}</span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-[#eee9e3]">
                      <div
                        className="h-full rounded-full bg-[#242321] transition-all"
                        style={{ width: `${expenseBarWidth}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#f8f5f1] p-4">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Sales
                    </div>

                    <div className="mt-1 text-lg font-black">
                      {formatMoney(totalSales)}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#f8f5f1] p-4">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Expenses
                    </div>

                    <div className="mt-1 text-lg font-black">
                      {formatMoney(totalExpenses)}
                    </div>
                  </div>
                </div>
              </div>

              {/* ORDER PERFORMANCE */}

              <div className="rounded-[30px] bg-[#f7eee7] p-5 shadow-sm sm:p-6">
                <div className="text-xl font-black">
                  {t("completedOrders")}
                </div>

                <p className="mt-1 text-xs text-gray-500">
                  {t("orders")}
                </p>

                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl bg-white/75 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-500">
                        {t("completedOrders")}
                      </span>

                      <span className="text-lg font-black">
                        {completedOrders}
                      </span>
                    </div>

                    <div className="mt-3 h-2 rounded-full bg-[#eadfd6]">
                      <div
                        className="h-full rounded-full bg-[#a95735]"
                        style={{
                          width:
                            totalOrders > 0
                              ? `${Math.min(
                                  (completedOrders / totalOrders) * 100,
                                  100,
                                )}%`
                              : "0%",
                        }}
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/75 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-500">
                        {t("pendingOrders")}
                      </span>

                      <span className="text-lg font-black">
                        {pendingOrders}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#242321] p-4 text-white">
                    <div className="text-xs font-semibold text-white/50">
                      {t("pendingPayments")}
                    </div>

                    <div className="mt-1 text-2xl font-black">
                      {formatMoney(pendingPayments)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RECENT ORDERS */}

            <div className="mt-5 rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xl font-black">
                    {t("recentOrders")}
                  </div>

                  <p className="mt-1 text-xs text-gray-400">
                    {t("latestOrders")}
                  </p>
                </div>

                <button
                  onClick={() => router.push("/orders")}
                  className="rounded-xl bg-[#f5f1ec] px-3 py-2 text-xs font-bold text-[#242321] transition hover:bg-[#eee8e0]"
                >
                  {t("viewAll")} →
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="mt-5 rounded-[24px] bg-[#f8f5f1] p-8 text-center sm:p-10">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                    ▣
                  </div>

                  <p className="mt-4 text-sm font-black">
                    {t("noOrdersYet")}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {t("createFirstOrder")}
                  </p>

                  <button
                    onClick={() => router.push("/orders")}
                    className="mt-4 rounded-xl bg-[#242321] px-5 py-2.5 text-xs font-bold text-white"
                  >
                    + {t("newOrder")}
                  </button>
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {orders.slice(0, 5).map((order) => {
                    const status = getStatus(
                      getOrderStatus(order),
                    );

                    const orderDate = getOrderDate(order);

                    return (
                      <div
                        key={order.id}
                        className="flex flex-col gap-4 rounded-[24px] border border-[#eee8e2] bg-[#fbfaf8] p-4 transition hover:bg-white sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f5eee8] text-base font-black text-[#a95735]">
                            {order.customerName
                              ? order.customerName.charAt(0).toUpperCase()
                              : "?"}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-black">
                              {order.customerName || "Customer"}
                            </p>

                            <p className="mt-1 truncate text-xs text-gray-400">
                              {order.product || "-"}
                              {order.quantity
                                ? ` × ${order.quantity}`
                                : ""}
                            </p>

                            {orderDate && (
                              <p className="mt-1 text-[10px] text-gray-400">
                                {orderDate}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <div className="text-left sm:text-right">
                            <p className="text-sm font-black">
                              {formatMoney(getOrderTotal(order))}
                            </p>

                            <p className="mt-1 text-[10px] text-gray-400">
                              {t("total")}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${status.className}`}
                          >
                            {status.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* FINAL SUMMARY */}

            <div className="mt-5 grid gap-5 md:grid-cols-2">

              {/* Profit */}

              <div className="rounded-[30px] bg-[#242321] p-6 text-white shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-white/40">
                      {t("profit")}
                    </div>

                    <div
                      className={`mt-3 text-4xl font-black ${
                        profit >= 0
                          ? "text-[#f3c49f]"
                          : "text-red-300"
                      }`}
                    >
                      {formatMoney(profit)}
                    </div>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-xl">
                    ↗
                  </div>
                </div>

                <p className="mt-3 text-xs text-white/40">
                  {t("totalSales")} − {t("totalExpenses")}
                </p>
              </div>

              {/* Pending Payments */}

              <div className="rounded-[30px] bg-[#f7eee7] p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#a95735]">
                      {t("pendingPayments")}
                    </div>

                    <div className="mt-3 text-4xl font-black">
                      {formatMoney(pendingPayments)}
                    </div>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-[#a95735]">
                    ₹
                  </div>
                </div>

                <p className="mt-3 text-xs text-gray-500">
                  {t("amountToCollect")}
                </p>
              </div>
            </div>

            <div className="h-8 md:hidden" />
          </div>
        </section>
      </div>

      {/* MOBILE RIGHT DRAWER */}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/30"
            aria-label="Close menu"
          />

          <aside className="absolute right-0 top-0 h-full w-[min(88vw,350px)] overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xl font-black">
                  Bake
                  <span className="text-[#a95735]">Smart</span>
                </div>

                <div className="mt-1 text-xs text-gray-500">
                  {t("tools")}
                </div>
              </div>

              <button
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f1ec] text-xl"
                aria-label="Close menu"
              >
                ×
              </button>
            </div>

            <div className="mt-7 space-y-2">
              {menuItems.map((item) => {
                const active = item.name === "Reports";

                return (
                  <button
                    key={item.path}
                    onClick={() => goToPage(item.path)}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition ${
                      active
                        ? "bg-[#242321] text-white"
                        : "text-gray-600 hover:bg-[#f5f1ec]"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        active ? "bg-white/10" : "bg-[#f5f1ec]"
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