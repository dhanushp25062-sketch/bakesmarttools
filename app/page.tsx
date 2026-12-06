"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "./lib/LanguageProvider";
import { useTheme } from "./lib/ThemeProvider";
import { loadBakeryRecords } from "./lib/bakesmart-data";

type Order = {
id: number;
customerName: string;
phone: string;
product: string;
quantity: number;
total: number;
advance: number;
deliveryDate: string;
status: string;
notes: string;
};

type Expense = {
id: number;
category: string;
amount: string;
date: string;
notes: string;
};

export default function Home() {
const [activeTab, setActiveTab] = useState("Dashboard");
const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
const [orders, setOrders] = useState<Order[]>([]);
const [currentDate, setCurrentDate] = useState<Date | null>(null);
const [expenses, setExpenses] = useState<Expense[]>([]);
const [loading, setLoading] = useState(true);

const router = useRouter();
const { language, setLanguage, t } = useLanguage();
const { theme } = useTheme();

const isProfessional = theme === "professional";
const primaryBg = isProfessional ? "bg-black" : "bg-[var(--primary)]";

useEffect(() => {
let isMounted = true;

async function loadDashboardData() {
  try {
    const [savedOrders, savedExpenses] = await Promise.all([
      loadBakeryRecords<Order>("bakesmart_orders"),
      loadBakeryRecords<Expense>("bakesmart_expenses"),
    ]);

    if (isMounted) {
      setOrders(savedOrders);
      setExpenses(savedExpenses);
    }
  } catch (error) {
    console.error("Dashboard data loading error:", error);

    if (isMounted) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to load bakery data. Please try again.",
      );
    }
  } finally {
    if (isMounted) {
      setCurrentDate(new Date());
      setLoading(false);
    }
  }
}

loadDashboardData();

return () => {
  isMounted = false;
};

}, []);

const todayDateKey = currentDate
? `${currentDate.getFullYear()}-${String(
        currentDate.getMonth() + 1,
      ).padStart(2, "0")}-${String(currentDate.getDate()).padStart(2, "0")}`
: "";

const dayName = currentDate
? currentDate.toLocaleDateString("en-US", {
weekday: "long",
})
: "";

const formattedTodayDate = currentDate
? currentDate.toLocaleDateString("en-IN", {
day: "2-digit",
month: "short",
year: "numeric",
})
: "";

function getSpecialDay(month: number, day: number) {
if (month === 1 && day === 1) return "New Year's Day";
if (month === 2 && day === 14) return "Valentine's Day";
if (month === 3 && day === 8) return "International Women's Day";
if (month === 5 && day === 1) return "Labour Day";
if (month === 6 && day === 5) return "World Environment Day";
if (month === 8 && day === 15) return "Independence Day";
if (month === 10 && day === 2) return "Gandhi Jayanti";
if (month === 11 && day === 14) return "Children's Day";
if (month === 12 && day === 25) return "Christmas Day";

return "";

}

const specialDay = currentDate
? getSpecialDay(
currentDate.getMonth() + 1,
currentDate.getDate(),
)
: "";

const todayOrders = orders.filter((order) => {
const orderDate = order.deliveryDate || "";

if (!orderDate) return false;

const date = new Date(orderDate);

if (isNaN(date.getTime())) {
  return orderDate === todayDateKey;
}

const orderDateKey = `${date.getFullYear()}-${String(
  date.getMonth() + 1,
).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

return orderDateKey === todayDateKey;

}).length;

const totalSales = orders.reduce(
(sum, order) => sum + Number(order.total || 0),
0,
);

const totalOrders = orders.length;

const pendingPayments = orders.reduce(
(sum, order) =>
sum +
Math.max(
Number(order.total || 0) - Number(order.advance || 0),
0,
),
0,
);

const totalExpenses = expenses.reduce(
(sum, expense) => sum + Number(expense.amount || 0),
0,
);

const estimatedProfit = totalSales - totalExpenses;

const recentOrders = [...orders]
.sort((a, b) => b.id - a.id)
.slice(0, 5);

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

const activeLabel =
menuItems.find((item) => item.name === activeTab)?.label ||
t("dashboard");

function handleNavigation(item: string) {
const selected = menuItems.find(
(menuItem) => menuItem.name === item,
);

if (!selected) return;

setActiveTab(item);
setMobileMenuOpen(false);
router.push(selected.path);

}

function formatCurrency(value: number) {
return `₹${value.toLocaleString("en-IN")}`;
}

function getStatusClasses(status: string) {
const value = (status || "").toLowerCase();

if (value === "completed" || value === "delivered") {
  return "bg-[#edf5ef] text-[#39734c]";
}

if (value === "confirmed") {
  return "bg-[#eef3f8] text-[#47627a]";
}

if (value === "cancelled" || value === "canceled") {
  return "bg-[#fceeee] text-[#a94442]";
}

return "bg-[#fff4df] text-[#a96b19]";

}

return (
<main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
<div className="flex min-h-screen">

    {/* DESKTOP SIDEBAR */}
    <aside className="fixed left-0 top-0 hidden h-screen w-[250px] border-r border-[var(--border)] bg-[var(--card)] md:flex md:flex-col">
      <div className="px-6 py-7">
        <div className="text-2xl font-black tracking-tight">
          Bake<span className="text-[var(--primary)]">Smart</span>
        </div>

        <div className="mt-1 text-xs font-medium text-[var(--foreground)]/65">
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
                type="button"
                onClick={() => handleNavigation(item.name)}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition-all ${
                  active
                    ? `${primaryBg} text-white shadow-md`
                    : "text-[var(--foreground)]/75 hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-base ${
                    active
                      ? "bg-white/10"
                      : "bg-[var(--surface)]"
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

      <div className="m-4 rounded-3xl bg-[var(--surface)] p-4">
        <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
          {t("yourBakery")}
        </div>

        <div className="mt-2 text-sm font-bold">
          {t("myBakery")}
        </div>

        <div className="mt-1 text-xs leading-5 text-[var(--foreground)]/65">
          {t("manageBakery")}
        </div>
      </div>
    </aside>

    <section className="flex-1 md:ml-[250px]">

      {/* MOBILE HEADER */}
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--card)] md:hidden">
        <div className="flex items-center justify-between px-4 py-4">
          <div>
            <div className="text-xl font-black tracking-tight">
              Bake<span className="text-[var(--primary)]">Smart</span>
            </div>

            <div className="mt-0.5 text-[11px] font-medium text-[var(--foreground)]/65">
              {activeLabel}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={language}
              onChange={(e) =>
                setLanguage(e.target.value as "en" | "kn" | "hi")
              }
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-2 py-2 text-xs font-bold outline-none"
            >
              <option value="en">EN</option>
              <option value="kn">ಕನ್ನಡ</option>
              <option value="hi">हिंदी</option>
            </select>

            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileMenuOpen(true)}
              className={`relative z-[9999] flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl ${primaryBg} text-lg text-white shadow-sm`}
            >
              ☰
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-6 lg:px-8 lg:py-9">

        {/* DESKTOP TITLE */}
        <div className="mb-8 hidden items-start justify-between md:flex">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--primary)]">
              <span>✦</span>
              <span>{t("welcomeBack")}</span>
            </div>

            <h1 className="mt-2 text-4xl font-black tracking-tight">
              {activeLabel}
            </h1>

            <p className="mt-2 max-w-xl text-sm text-[var(--foreground)]/65">
              {t("manageBakerySimple")}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={language}
              onChange={(e) =>
                setLanguage(e.target.value as "en" | "kn" | "hi")
              }
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm font-semibold shadow-sm outline-none"
            >
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ</option>
              <option value="hi">हिन्दी</option>
            </select>

            <button
              type="button"
              onClick={() => router.push("/orders")}
              className={`rounded-2xl ${primaryBg} px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90`}
            >
              + {t("newOrder")}
            </button>
          </div>
        </div>

        {/* MOBILE TITLE */}
        <div className="mb-5 md:hidden">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
            <span>✦</span>
            <span>{t("dashboard")}</span>
          </div>

          <h1 className="mt-2 text-3xl font-black tracking-tight">
            {activeLabel}
          </h1>

          <p className="mt-1 text-sm text-[var(--foreground)]/65">
            {t("manageBakerySimple")}
          </p>
        </div>

        {/* DATE */}
        <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--foreground)]/65">
            <span className="text-[var(--primary)]">●</span>
            <span>{formattedTodayDate}</span>
            <span className="text-[var(--foreground)]/35">|</span>
            <span>{dayName}</span>
          </div>

          {specialDay && (
            <div className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-[10px] font-bold text-[var(--primary)]">
              ✦ {specialDay}
            </div>
          )}
        </div>

        {/* HERO CARD */}
        <div
          className="overflow-hidden rounded-[30px] p-6 text-white shadow-lg transition-colors duration-300 sm:p-8"
          style={{
            background:
              isProfessional
                ? "#000000"
                : theme === "classic"
                  ? "#a95735"
                  : "var(--primary)",
          }}
        >
          <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d99b70]" />
                BakeSmart Tools
              </div>

              <h2 className="mt-4 max-w-2xl text-2xl font-black leading-tight sm:text-3xl">
                {t("welcomeBack")} 👋
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
                {t("manageBakerySimple")}
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push("/orders")}
              className="w-full rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-black transition hover:bg-gray-100 sm:w-auto"
            >
              + {t("newOrder")}
            </button>
          </div>
        </div>

        {/* STATS */}
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <StatCard
            title={t("estimatedProfit")}
            value={formatCurrency(estimatedProfit)}
            subtitle={t("basedOnRecordedData")}
            icon="↗"
            accent="brown"
          />

          <StatCard
            title="Total Orders"
            value={totalOrders.toString()}
            subtitle="All recorded orders"
            icon="▣"
            accent="dark"
          />

          <StatCard
            title="Today Orders"
            value={todayOrders.toString()}
            subtitle="Orders for today"
            icon="◷"
            accent="gold"
          />

          <StatCard
            title={t("pendingPayments")}
            value={formatCurrency(pendingPayments)}
            subtitle={t("amountToCollect")}
            icon="!"
            accent="green"
          />
        </div>

        {/* QUICK ACTIONS */}
        <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-[30px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xl font-black">
                  {t("quickActions")}
                </div>

                <p className="mt-1 text-xs text-[var(--foreground)]/50">
                  {t("commonThings")}
                </p>
              </div>

              <div className="rounded-xl bg-[var(--surface)] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[var(--primary)]">
                Tools
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <QuickAction
                icon="＋"
                title={t("addNewOrder")}
                text={t("createCustomerOrder")}
                href="/orders"
                professional={isProfessional}
              />

              <QuickAction
                icon="₹"
                title={t("costCalculator")}
                text={t("calculateProductCost")}
                href="/tools"
                professional={isProfessional}
              />

              <QuickAction
                icon="◆"
                title={t("addProduct")}
                text={t("saveBakeryProduct")}
                href="/products"
                professional={isProfessional}
              />

              <QuickAction
                icon="▥"
                title={t("viewReports")}
                text={t("checkBakeryNumbers")}
                href="/reports"
                professional={isProfessional}
              />
            </div>
          </div>

          {/* SIDE CARD */}
          <div
            className="rounded-[30px] p-6 text-white shadow-sm sm:p-7"
            style={{
              backgroundColor: isProfessional
                ? "#000000"
                : "var(--primary)",
            }}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-lg">
              ✦
            </div>

            <div className="mt-5 text-xs font-bold uppercase tracking-wider text-white/60">
              {t("bakeSmartTools")}
            </div>

            <h2 className="mt-3 text-2xl font-black leading-tight">
              {t("simpleBakeryManager")}
            </h2>

            <p className="mt-3 text-sm leading-6 text-white/60">
              {t("organiseBakery")}
            </p>

            <Link
              href="/tools"
              className="mt-6 inline-flex rounded-2xl bg-white px-4 py-3 text-sm font-bold text-black transition hover:bg-gray-100"
            >
              {t("exploreTools")} →
            </Link>
          </div>
        </div>

        {/* RECENT ORDERS */}
        <div className="mt-5 rounded-[30px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xl font-black">
                {t("recentOrders")}
              </div>

              <p className="mt-1 text-xs text-[var(--foreground)]/50">
                {t("latestOrders")}
              </p>
            </div>

            <Link
              href="/orders"
              className="rounded-xl bg-[var(--surface)] px-3 py-2 text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--surface)]"
            >
              {t("viewAll")} →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div
              className={`mt-5 rounded-[24px] p-8 text-center sm:p-10 ${
                isProfessional
                  ? "bg-black text-white"
                  : "bg-[var(--background)]"
              }`}
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                📦
              </div>

              <p className="mt-4 text-sm font-black">
                {t("noOrdersYet")}
              </p>

              <p
                className={`mt-1 text-xs ${
                  isProfessional
                    ? "text-white/60"
                    : "text-[var(--foreground)]/65"
                }`}
              >
                {t("createFirstOrder")}
              </p>

              <Link
                href="/orders"
                className={`mt-4 inline-flex rounded-xl ${primaryBg} px-5 py-2.5 text-xs font-bold text-white`}
              >
                + {t("newOrder")}
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {recentOrders.map((order) => {
                const balance = Math.max(
                  Number(order.total || 0) -
                    Number(order.advance || 0),
                  0,
                );

                return (
                  <div
                    key={order.id}
                    className="flex flex-col gap-4 rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-4 transition hover:bg-[var(--card)] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface)] text-base font-black text-[var(--primary)]">
                        {order.customerName
                          ? order.customerName.charAt(0).toUpperCase()
                          : "?"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-black">
                          {order.customerName || "Customer"}
                        </p>

                        <p className="mt-1 truncate text-xs text-[var(--foreground)]/50">
                          {order.product} × {order.quantity}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-black">
                          {formatCurrency(Number(order.total || 0))}
                        </p>

                        <p className="mt-1 text-[11px] text-[var(--foreground)]/50">
                          Balance: {formatCurrency(balance)}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${getStatusClasses(
                          order.status,
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SALES / PAYMENTS */}
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div
            className={`rounded-[30px] p-6 ${
              isProfessional
                ? "bg-black text-white"
                : "bg-[var(--surface)]"
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <div
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isProfessional
                      ? "text-white/60"
                      : "text-[var(--primary)]"
                  }`}
                >
                  {t("totalSales")}
                </div>

                <div className="mt-3 text-3xl font-black">
                  {formatCurrency(totalSales)}
                </div>
              </div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl ${
                  isProfessional
                    ? "bg-[#292929] text-white"
                    : "bg-[var(--card)] text-[var(--primary)]"
                }`}
              >
                ₹
              </div>
            </div>

            <p
              className={`mt-3 text-xs ${
                isProfessional
                  ? "text-white/60"
                  : "text-[var(--foreground)]/65"
              }`}
            >
              {t("noSalesYet")}
            </p>
          </div>

          <div className="rounded-[30px] border border-[var(--border)] bg-[var(--card)] p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]/50">
                  {t("pendingPayments")}
                </div>

                <div className="mt-3 text-3xl font-black">
                  {formatCurrency(pendingPayments)}
                </div>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface)] text-xl text-[var(--primary)]">
                ₹
              </div>
            </div>

            <p className="mt-3 text-xs text-[var(--foreground)]/50">
              {t("amountToCollect")}
            </p>
          </div>
        </div>

        <div className="h-8 md:hidden" />
      </div>
    </section>
  </div>

  {/* MOBILE DRAWER */}
  {mobileMenuOpen && typeof document !== "undefined" && createPortal(
    <div className="fixed inset-0 z-[2147483647] md:hidden">
      <button
        type="button"
        aria-label="Close menu backdrop"
        className="absolute inset-0 z-0 h-full w-full cursor-default bg-black/40"
        onClick={() => setMobileMenuOpen(false)}
      />

      <aside className="absolute right-0 top-0 z-10 flex h-full w-[min(88vw,350px)] flex-col overflow-y-auto border-l border-[var(--border)] bg-[var(--card)] p-5 text-[var(--foreground)] shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xl font-black">
              Bake<span className="text-[var(--primary)]">Smart</span>
            </div>

            <div className="mt-1 text-xs text-[var(--foreground)]/65">
              {t("tools")}
            </div>
          </div>

          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileMenuOpen(false)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface)] text-xl"
          >
            ×
          </button>
        </div>

        <div className="mt-7 space-y-2">
          {menuItems.map((item) => {
            const active = activeTab === item.name;

            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => {
                  setActiveTab(item.name);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition ${
                  active
                    ? `${primaryBg} text-white`
                    : "text-[var(--foreground)]/75 hover:bg-[var(--surface)]"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    active
                      ? "bg-white/10"
                      : "bg-[var(--surface)]"
                  }`}
                >
                  {item.icon}
                </span>

                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="mt-6 rounded-3xl bg-[var(--surface)] p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
            {t("yourBakery")}
          </div>

          <div className="mt-2 text-sm font-bold">
            {t("myBakery")}
          </div>

          <div className="mt-1 text-xs leading-5 text-[var(--foreground)]/65">
            {t("manageBakery")}
          </div>
        </div>
      </aside>
    </div>,
    document.body,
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
brown: "bg-[var(--surface)] text-[var(--primary)]",
dark: "bg-[var(--surface)] text-[var(--foreground)]",
gold: "bg-[#fff4df] text-[#a96b19]",
green: "bg-[#edf5ef] text-[#39734c]",
};

return (
<div className="rounded-[26px] border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm sm\:p-5">
<div className="flex items-start justify-between gap-2">
<div
className={`flex h-10 w-10 items-center justify-center rounded-2xl text-lg font-bold ${accentClasses[accent]}`}
>
{icon}
</div>

    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--foreground)]/50">
      {title}
    </span>
  </div>

  <div className="mt-4 text-xl font-black sm:text-2xl">
    {value}
  </div>

  <div className="mt-1 text-[11px] text-[var(--foreground)]/50">
    {subtitle}
  </div>
</div>

);
}

/* =========================================================
QUICK ACTION
========================================================= */

function QuickAction({
icon,
title,
text,
href,
professional,
}: {
icon: string;
title: string;
text: string;
href: string;
professional: boolean;
}) {
const router = useRouter();

return (
<button
type="button"
onClick={() => router.push(href)}
className={`group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm ${         professional           ? "border-[#333333] bg-black text-white hover:bg-[#171717]"           : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)] hover:bg-[var(--card)]"       }`}
>
<div
className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-base font-black transition ${           professional             ? "bg-[#292929] text-white"             : "bg-[var(--surface)] text-[var(--primary)] group-hover:bg-[var(--primary)] group-hover:text-white"         }`}
>
{icon}
</div>

  <div className="min-w-0">
    <p className="text-sm font-black">
      {title}
    </p>

    <p
      className={`mt-1 text-[11px] leading-4 ${
        professional
          ? "text-white/60"
          : "text-[var(--foreground)]/50"
      }`}
    >
      {text}
    </p>
  </div>
</button>

);
}