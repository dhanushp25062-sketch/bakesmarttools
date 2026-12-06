"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../lib/LanguageProvider";
import { loadBakeryRecords } from "../lib/bakesmart-data";

type Activity = {
  id: number;
  type: "order" | "expense" | "customer";
  title: string;
  description: string;
  amount?: number;
};

export default function CalendarPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const [orders, setOrders] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  const [yearPickerOpen, setYearPickerOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadCalendarData() {
      const today = new Date();

      setCurrentDate(today);
      setSelectedDate(today);

      try {
        const [
          savedOrders,
          savedExpenses,
          savedCustomers,
        ] = await Promise.all([
          loadBakeryRecords<any>("bakesmart_orders"),
          loadBakeryRecords<any>("bakesmart_expenses"),
          loadBakeryRecords<any>("bakesmart_customers"),
        ]);

        if (isMounted) {
          setOrders(savedOrders);
          setExpenses(savedExpenses);
          setCustomers(savedCustomers);
        }
      } catch (error) {
        console.error("Calendar data loading error:", error);

        if (isMounted) {
          alert(
            error instanceof Error
              ? error.message
              : "Unable to load calendar data. Please try again.",
          );
        }
      }
    }

    loadCalendarData();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!currentDate || !selectedDate) {
    return null;
  }

  /* =========================================================
     MENU
  ========================================================= */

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
      label: t("calendar"),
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

  const activeTab = "Calendar";

  const activeLabel =
    menuItems.find((item) => item.name === activeTab)?.label ||
    t("calendar");

  /* =========================================================
     MONTHS / WEEKDAYS
  ========================================================= */

  const monthNames =
    language === "kn"
      ? [
          "ಜನವರಿ",
          "ಫೆಬ್ರವರಿ",
          "ಮಾರ್ಚ್",
          "ಏಪ್ರಿಲ್",
          "ಮೇ",
          "ಜೂನ್",
          "ಜುಲೈ",
          "ಆಗಸ್ಟ್",
          "ಸೆಪ್ಟೆಂಬರ್",
          "ಅಕ್ಟೋಬರ್",
          "ನವೆಂಬರ್",
          "ಡಿಸೆಂಬರ್",
        ]
      : language === "hi"
        ? [
            "जनवरी",
            "फ़रवरी",
            "मार्च",
            "अप्रैल",
            "मई",
            "जून",
            "जुलाई",
            "अगस्त",
            "सितंबर",
            "अक्टूबर",
            "नवंबर",
            "दिसंबर",
          ]
        : [
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
          ];

  const weekdays =
    language === "kn"
      ? ["ಭಾನು", "ಸೋಮ", "ಮಂಗಳ", "ಬುಧ", "ಗುರು", "ಶುಕ್ರ", "ಶನಿ"]
      : language === "hi"
        ? ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"]
        : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const today = new Date();

  /* =========================================================
     DATE HELPERS
  ========================================================= */

  const isToday = (date: Date) =>
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  const isSameDate = (a: Date, b: Date) =>
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear();

  const isFutureDate = (date: Date) => {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);

    const t = new Date(today);
    t.setHours(23, 59, 59, 999);

    return d > t;
  };

  const isAllowedDate = (date: Date) => {
    const oneYearAgo = new Date(
      today.getFullYear() - 1,
      today.getMonth(),
      today.getDate(),
    );

    return date >= oneYearAgo;
  };

  const formatDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const getOrderDate = (order: any) =>
    order.deliveryPickupDate ||
    order.deliveryDate ||
    order.date ||
    "";

  const getExpenseDate = (expense: any) =>
    expense.date || "";

  const getCustomerDate = (customer: any) =>
    customer.createdAt ||
    customer.date ||
    customer.createdDate ||
    "";

  /* =========================================================
     ACTIVITIES
  ========================================================= */

  const getActivitiesForDate = (
    date: Date,
  ): Activity[] => {
    const selectedKey = formatDateKey(date);
    const result: Activity[] = [];

    orders.forEach((order) => {
      const rawDate = getOrderDate(order);

      if (!rawDate) return;

      const orderDate = new Date(rawDate);

      if (Number.isNaN(orderDate.getTime())) return;

      if (formatDateKey(orderDate) === selectedKey) {
        result.push({
          id: Number(order.id) || Math.random(),
          type: "order",
          title:
            order.customerName ||
            t("newOrderOnDate"),
          description:
            order.product ||
            t("newOrderOnDate"),
          amount: Number(
            order.totalAmount ??
              order.total ??
              0,
          ),
        });
      }
    });

    expenses.forEach((expense) => {
      const rawDate = getExpenseDate(expense);

      if (!rawDate) return;

      const expenseDate = new Date(rawDate);

      if (Number.isNaN(expenseDate.getTime())) return;

      if (formatDateKey(expenseDate) === selectedKey) {
        result.push({
          id: Number(expense.id) || Math.random(),
          type: "expense",
          title:
            expense.category ||
            t("expenseRecordedOnDate"),
          description:
            expense.notes ||
            t("expenseRecordedOnDate"),
          amount: Number(expense.amount || 0),
        });
      }
    });

    customers.forEach((customer) => {
      const rawDate = getCustomerDate(customer);

      if (!rawDate) return;

      const customerDate = new Date(rawDate);

      if (Number.isNaN(customerDate.getTime())) return;

      if (formatDateKey(customerDate) === selectedKey) {
        result.push({
          id: Number(customer.id) || Math.random(),
          type: "customer",
          title:
            customer.name ||
            customer.customerName ||
            t("customerAddedOnDate"),
          description: t("customerAddedOnDate"),
        });
      }
    });

    return result;
  };

  const getStatsForDate = (date: Date) => {
    const activities = getActivitiesForDate(date);

    const orderActivities = activities.filter(
      (item) => item.type === "order",
    );

    const customerActivities = activities.filter(
      (item) => item.type === "customer",
    );

    const expenseActivities = activities.filter(
      (item) => item.type === "expense",
    );

    const sales = orderActivities.reduce(
      (sum, item) =>
        sum + Number(item.amount || 0),
      0,
    );

    const expenseTotal = expenseActivities.reduce(
      (sum, item) =>
        sum + Number(item.amount || 0),
      0,
    );

    return {
      orders: orderActivities.length,
      customers: customerActivities.length,
      sales,
      expenses: expenseTotal,
    };
  };

  /* =========================================================
     CALENDAR GRID
  ========================================================= */

  const getMonthDays = () => {
    const firstDay = new Date(
      currentYear,
      currentMonth,
      1,
    ).getDay();

    const daysInMonth = new Date(
      currentYear,
      currentMonth + 1,
      0,
    ).getDate();

    const previousMonthDays = new Date(
      currentYear,
      currentMonth,
      0,
    ).getDate();

    const days: {
      date: Date;
      isCurrentMonth: boolean;
    }[] = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({
        date: new Date(
          currentYear,
          currentMonth - 1,
          previousMonthDays - i,
        ),
        isCurrentMonth: false,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push({
        date: new Date(
          currentYear,
          currentMonth,
          day,
        ),
        isCurrentMonth: true,
      });
    }

    let nextDay = 1;

    while (days.length < 42) {
      days.push({
        date: new Date(
          currentYear,
          currentMonth + 1,
          nextDay,
        ),
        isCurrentMonth: false,
      });

      nextDay++;
    }

    return days;
  };

  const monthDays = getMonthDays();

  /* =========================================================
     NAVIGATION
  ========================================================= */

  const changeMonth = (direction: number) => {
    setCurrentDate(
      new Date(
        currentYear,
        currentMonth + direction,
        1,
      ),
    );
  };

  const selectMonth = (month: number) => {
    setCurrentDate(
      new Date(
        currentYear,
        month,
        1,
      ),
    );

    setMonthPickerOpen(false);
    setYearPickerOpen(false);
  };

  const selectYear = (year: number) => {
    setCurrentDate(
      new Date(
        year,
        currentMonth,
        1,
      ),
    );

    setYearPickerOpen(false);
    setMonthPickerOpen(false);
  };

  const goToToday = () => {
    const todayDate = new Date();

    setCurrentDate(todayDate);
    setSelectedDate(todayDate);

    setMonthPickerOpen(false);
    setYearPickerOpen(false);
  };

  const stats = getStatsForDate(selectedDate);

  const years = Array.from(
    { length: 12 },
    (_, index) =>
      currentYear - 1 + index,
  );

  /* =========================================================
     SPECIAL DAY
  ========================================================= */

  const specialDay = (() => {
    if (
      currentMonth === 0 &&
      selectedDate.getDate() === 1
    ) {
      return language === "kn"
        ? "ಹೊಸ ವರ್ಷದ ದಿನ"
        : language === "hi"
          ? "नव वर्ष दिवस"
          : "New Year's Day";
    }

    if (
      currentMonth === 1 &&
      selectedDate.getDate() === 14
    ) {
      return language === "kn"
        ? "ವ್ಯಾಲೆಂಟೈನ್ಸ್ ಡೇ"
        : language === "hi"
          ? "वैलेंटाइन डे"
          : "Valentine's Day";
    }

    if (
      currentMonth === 11 &&
      selectedDate.getDate() === 25
    ) {
      return language === "kn"
        ? "ಕ್ರಿಸ್ಮಸ್"
        : language === "hi"
          ? "क्रिसमस"
          : "Christmas";
    }

    return null;
  })();

  const formatSelectedDate = () => {
    const day = selectedDate.getDate();
    const month = monthNames[selectedDate.getMonth()];
    const year = selectedDate.getFullYear();

    return `${day} ${month} ${year}`;
  };

  const getActivityTypeLabel = (
    type: Activity["type"],
  ) => {
    if (type === "order") return t("orders");
    if (type === "expense") return t("expenses");
    return t("customers");
  };

  /* =========================================================
     NAVIGATION HANDLER
  ========================================================= */

  function handleNavigation(item: string) {
    const selected = menuItems.find(
      (menuItem) => menuItem.name === item,
    );

    if (!selected) return;

    setMobileMenuOpen(false);

    if (selected.path !== "/calendar") {
      router.push(selected.path);
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f5f1] text-[#242321]">
      <div className="flex min-h-screen">

        {/* =====================================================
            DESKTOP SIDEBAR
        ===================================================== */}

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
                const active =
                  activeTab === item.name;

                return (
                  <button
                    key={item.path}
                    onClick={() =>
                      handleNavigation(
                        item.name,
                      )
                    }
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

        {/* =====================================================
            MAIN
        ===================================================== */}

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
                      e.target.value as
                        | "en"
                        | "kn"
                        | "hi",
                    )
                  }
                  className="rounded-xl border border-[#e7e0d8] bg-white px-2 py-2 text-xs font-bold outline-none"
                >
                  <option value="en">
                    EN
                  </option>

                  <option value="kn">
                    ಕನ್ನಡ
                  </option>

                  <option value="hi">
                    हिंदी
                  </option>
                </select>

                <button
                  onClick={() =>
                    setMobileMenuOpen(true)
                  }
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

                  <span>
                    {t("welcomeBack")}
                  </span>
                </div>

                <h1 className="mt-2 text-4xl font-black tracking-tight">
                  {activeLabel}
                </h1>

                <p className="mt-2 max-w-xl text-sm text-gray-500">
                  {language === "kn"
                    ? "ನಿಮ್ಮ ಬೇಕರಿಯ ದಿನಾಂಕಗಳು ಮತ್ತು ಚಟುವಟಿಕೆಗಳನ್ನು ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ ನಿರ್ವಹಿಸಿ."
                    : language === "hi"
                      ? "अपनी बेकरी की तारीखों और गतिविधियों को एक ही जगह मैनेज करें।"
                      : "Manage your bakery dates and activities in one place."}
                </p>
              </div>

              <div className="flex items-center gap-3">

                <select
                  value={language}
                  onChange={(e) =>
                    setLanguage(
                      e.target.value as
                        | "en"
                        | "kn"
                        | "hi",
                    )
                  }
                  className="rounded-2xl border border-[#e7e0d8] bg-white px-4 py-3 text-sm font-semibold shadow-sm outline-none"
                >
                  <option value="en">
                    English
                  </option>

                  <option value="kn">
                    ಕನ್ನಡ
                  </option>

                  <option value="hi">
                    हिन्दी
                  </option>
                </select>

                <button
                  onClick={() =>
                    router.push("/orders")
                  }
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

                <span>
                  {t("bakeryManagement")}
                </span>
              </div>

              <h1 className="mt-2 text-3xl font-black tracking-tight">
                {activeLabel}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {language === "kn"
                  ? "ನಿಮ್ಮ ಬೇಕರಿಯ ದಿನಾಂಕಗಳು ಮತ್ತು ಚಟುವಟಿಕೆಗಳನ್ನು ನಿರ್ವಹಿಸಿ."
                  : language === "hi"
                    ? "अपनी बेकरी की तारीखों और गतिविधियों को मैनेज करें।"
                    : "Manage your bakery dates and activities."}
              </p>

            </div>

            {/* HERO */}

            <section className="overflow-hidden rounded-[30px] bg-[#242321] p-6 text-white shadow-lg sm:p-8">

              <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">

                <div>

                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#d99b70]" />

                    {t("bakeSmartTools")}
                  </div>

                  <h2 className="mt-4 max-w-2xl text-2xl font-black leading-tight sm:text-3xl">
                    {t("bakeryCalendar")}
                  </h2>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-white/50">
                    {language === "kn"
                      ? "ಹಿಂದಿನ, ಇಂದಿನ ಮತ್ತು ಮುಂದಿನ ಬೇಕರಿ ದಿನಾಂಕಗಳನ್ನು ಸುಲಭವಾಗಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ."
                      : language === "hi"
                        ? "पिछली, आज की और आने वाली बेकरी तारीखों को आसानी से ट्रैक करें।"
                        : "Easily track your past, present and future bakery dates."}
                  </p>

                </div>

                <button
                  onClick={goToToday}
                  className="w-full rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-[#242321] transition hover:bg-[#f5f1ec] sm:w-auto"
                >
                  {t("goToToday")}
                </button>

              </div>

            </section>

            {/* SPECIAL DAY */}

            {specialDay && (
              <div className="mt-5 rounded-[30px] border border-[#eadfd6] bg-[#fff4df] p-5 shadow-sm">

                <div className="flex items-center gap-4">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-xl">
                    ✦
                  </div>

                  <div>

                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#a95735]">
                      {t("specialDay")}
                    </p>

                    <p className="mt-1 text-lg font-black">
                      {specialDay}
                    </p>

                  </div>

                </div>

              </div>
            )}

            {/* STATS */}

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">

              <CalendarStat
                title={t("ordersOnDate")}
                value={String(stats.orders)}
                subtitle={
                  isFutureDate(selectedDate)
                    ? t("futureOrders")
                    : t("orders")
                }
                icon="▣"
                accent="brown"
              />

              <CalendarStat
                title={t("customersOnDate")}
                value={String(stats.customers)}
                subtitle={t("customers")}
                icon="♙"
                accent="green"
              />

              <CalendarStat
                title={t("salesOnDate")}
                value={`₹${stats.sales.toLocaleString(
                  "en-IN",
                )}`}
                subtitle={t("totalSales")}
                icon="₹"
                accent="gold"
              />

              <CalendarStat
                title={t("expensesOnDate")}
                value={`₹${stats.expenses.toLocaleString(
                  "en-IN",
                )}`}
                subtitle={t("totalExpenses")}
                icon="−"
                accent="dark"
              />

            </div>

            {/* =================================================
                CALENDAR
            ================================================= */}

            <section className="mt-5 rounded-[30px] border border-[#eadfd6] bg-white p-4 shadow-sm sm:p-6">

              {/* CALENDAR HEADER */}

              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                <div>

                  <div className="text-xs font-bold uppercase tracking-wider text-[#a95735]">
                    {t("monthlyCalendar")}
                  </div>

                  <div className="mt-2 flex flex-wrap items-baseline gap-2">

                    <h2 className="text-2xl font-black tracking-tight">
                      {monthNames[currentMonth]}
                    </h2>

                    <span className="text-lg font-bold text-[#9b928a]">
                      {currentYear}
                    </span>

                  </div>

                  <p className="mt-1 text-xs text-gray-400">
                    {language === "kn"
                      ? "ನಿಮ್ಮ ಬೇಕರಿಯ ಎಲ್ಲಾ ದಿನಾಂಕಗಳು ಮತ್ತು ಚಟುವಟಿಕೆಗಳನ್ನು ಇಲ್ಲಿ ನಿರ್ವಹಿಸಿ."
                      : language === "hi"
                        ? "अपनी बेकरी की सभी तारीखों और गतिविधियों को यहां मैनेज करें।"
                        : "Manage all your bakery dates and activities here."}
                  </p>

                </div>

                {/* CONTROLS */}

                <div className="flex flex-wrap items-center gap-2">

                  {/* MONTH */}

                  <div className="relative">

                    <button
                      onClick={() => {
                        setMonthPickerOpen(
                          !monthPickerOpen,
                        );
                        setYearPickerOpen(false);
                      }}
                      className="min-w-[125px] rounded-xl border border-[#e7e0d8] bg-[#fbfaf8] px-3.5 py-2.5 text-left text-xs font-black transition hover:bg-[#f5f1ec] sm:text-sm"
                    >
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#a95735]">
                        Month
                      </span>

                      <span className="ml-2">
                        {monthNames[currentMonth]}
                      </span>

                      <span className="ml-1 text-[#9b928a]">
                        ▾
                      </span>
                    </button>

                    {monthPickerOpen && (
                      <div className="absolute left-0 top-full z-30 mt-2 grid w-[300px] grid-cols-2 gap-2 rounded-2xl border border-[#eadfd6] bg-white p-3 shadow-xl">

                        {monthNames.map(
                          (month, index) => (
                            <button
                              key={month}
                              onClick={() =>
                                selectMonth(index)
                              }
                              className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                                index === currentMonth
                                  ? "bg-[#242321] text-white"
                                  : "hover:bg-[#f7eee7]"
                              }`}
                            >
                              {month}
                            </button>
                          ),
                        )}

                      </div>
                    )}

                  </div>

                  {/* YEAR */}

                  <div className="relative">

                    <button
                      onClick={() => {
                        setYearPickerOpen(
                          !yearPickerOpen,
                        );
                        setMonthPickerOpen(false);
                      }}
                      className="min-w-[95px] rounded-xl border border-[#e7e0d8] bg-[#fbfaf8] px-3.5 py-2.5 text-left text-xs font-black transition hover:bg-[#f5f1ec] sm:text-sm"
                    >
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#a95735]">
                        Year
                      </span>

                      <span className="ml-2">
                        {currentYear}
                      </span>

                      <span className="ml-1 text-[#9b928a]">
                        ▾
                      </span>
                    </button>

                    {yearPickerOpen && (
                      <div className="absolute right-0 top-full z-30 mt-2 grid max-h-[330px] w-[220px] grid-cols-2 gap-2 overflow-y-auto rounded-2xl border border-[#eadfd6] bg-white p-3 shadow-xl">

                        {years.map((year) => (
                          <button
                            key={year}
                            onClick={() =>
                              selectYear(year)
                            }
                            className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                              year === currentYear
                                ? "bg-[#242321] text-white"
                                : "hover:bg-[#f7eee7]"
                            }`}
                          >
                            {year}
                          </button>
                        ))}

                      </div>
                    )}

                  </div>

                  {/* PREVIOUS */}

                  <button
                    onClick={() =>
                      changeMonth(-1)
                    }
                    aria-label="Previous month"
                    className="flex h-[43px] w-[43px] items-center justify-center rounded-xl border border-[#e7e0d8] bg-[#fbfaf8] text-xl font-black text-[#242321] transition hover:bg-[#f5f1ec]"
                  >
                    ‹
                  </button>

                  {/* NEXT */}

                  <button
                    onClick={() =>
                      changeMonth(1)
                    }
                    aria-label="Next month"
                    className="flex h-[43px] w-[43px] items-center justify-center rounded-xl border border-[#e7e0d8] bg-[#fbfaf8] text-xl font-black text-[#242321] transition hover:bg-[#f5f1ec]"
                  >
                    ›
                  </button>

                  {/* TODAY */}

                  <button
                    onClick={goToToday}
                    className="rounded-xl bg-[#242321] px-4 py-2.5 text-xs font-black text-white shadow-sm transition hover:opacity-90 sm:text-sm"
                  >
                    {t("today")}
                  </button>

                </div>

              </div>

              {/* HELPER */}

              <div className="mt-4 rounded-xl bg-[#f8f5f1] px-4 py-2.5 text-[11px] font-medium text-gray-500">
                {language === "kn"
                  ? "ಕಳೆದ 1 ವರ್ಷ, ಇಂದಿನ ದಿನಾಂಕ ಮತ್ತು ಎಲ್ಲಾ ಮುಂದಿನ ದಿನಾಂಕಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಬಹುದು."
                  : language === "hi"
                    ? "पिछले 1 साल, आज की तारीख और सभी आने वाली तारीखों को चुना जा सकता है।"
                    : "You can select the past 1 year, today and all future dates."}
              </div>

              {/* CALENDAR GRID */}

              <div className="mt-4 overflow-hidden rounded-2xl border border-[#eadfd6]">

                {/* WEEKDAYS */}

                <div className="grid grid-cols-7 border-b border-[#eadfd6] bg-[#f7eee7]">

                  {weekdays.map((day) => (
                    <div
                      key={day}
                      className="px-1 py-3 text-center text-[9px] font-black uppercase tracking-wider text-[#756c65] sm:py-3.5 sm:text-[11px]"
                    >
                      {day}
                    </div>
                  ))}

                </div>

                {/* DAYS */}

                <div className="grid grid-cols-7">

                  {monthDays.map(
                    ({
                      date,
                      isCurrentMonth,
                    }) => {

                      const activities =
                        getActivitiesForDate(
                          date,
                        );

                      const allowed =
                        isAllowedDate(
                          date,
                        );

                      const selected =
                        isSameDate(
                          date,
                          selectedDate,
                        );

                      const todayDate =
                        isToday(date);

                      return (
                        <button
                          key={date.toISOString()}
                          disabled={!allowed}
                          onClick={() => {
                            if (allowed) {
                              setSelectedDate(
                                date,
                              );
                            }
                          }}
                          className={`relative min-h-[82px] border-b border-r border-[#eee8e2] p-1.5 text-left transition sm:min-h-[110px] sm:p-2.5 ${
                            !isCurrentMonth
                              ? "bg-[#fbfaf8]"
                              : "bg-white"
                          } ${
                            !allowed
                              ? "cursor-not-allowed opacity-25"
                              : "hover:bg-[#fdf8f4]"
                          } ${
                            selected
                              ? "bg-[#fffaf7] ring-2 ring-inset ring-[#a95735]"
                              : ""
                          }`}
                        >

                          {/* DATE */}

                          <div className="flex items-center justify-between">

                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-black transition sm:h-8 sm:w-8 sm:text-xs ${
                                todayDate
                                  ? "bg-[#a95735] text-white shadow-sm"
                                  : isCurrentMonth
                                    ? "text-[#242321]"
                                    : "text-[#b6aea7]"
                              }`}
                            >
                              {date.getDate()}
                            </span>

                            {activities.length > 0 && (
                              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f7eee7] px-1.5 text-[8px] font-black text-[#a95735] sm:h-6 sm:min-w-6 sm:text-[9px]">
                                {activities.length}
                              </span>
                            )}

                          </div>

                          {/* ACTIVITIES */}

                          {activities.length > 0 && (
                            <div className="mt-2 space-y-1">

                              {activities
                                .slice(0, 3)
                                .map((activity) => (
                                  <div
                                    key={`${activity.type}-${activity.id}`}
                                    className={`truncate rounded-md px-1.5 py-1 text-[8px] font-bold leading-tight sm:rounded-lg sm:px-2 sm:py-1.5 sm:text-[9px] ${
                                      activity.type ===
                                      "order"
                                        ? "bg-[#f7eee7] text-[#a95735]"
                                        : activity.type ===
                                            "expense"
                                          ? "bg-[#fff4df] text-[#8c621d]"
                                          : "bg-[#edf5ef] text-[#4e7659]"
                                    }`}
                                  >
                                    {activity.title}
                                  </div>
                                ))}

                              {activities.length > 3 && (
                                <div className="px-1 text-[8px] font-bold text-[#9b928a]">
                                  +{activities.length - 3}{" "}
                                  {activities.length - 3 === 1
                                    ? "activity"
                                    : "activities"}
                                </div>
                              )}

                            </div>
                          )}

                        </button>
                      );
                    },
                  )}

                </div>

              </div>

              {/* LEGEND */}

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-semibold text-[#756c65] sm:text-xs">

                <LegendItem
                  color="bg-[#a95735]"
                  label={t("orders")}
                />

                <LegendItem
                  color="bg-[#d39c39]"
                  label={t("expenses")}
                />

                <LegendItem
                  color="bg-[#5c8b69]"
                  label={t("customers")}
                />

                <LegendItem
                  color="bg-[#242321]"
                  label={t("future")}
                />

              </div>

            </section>

            {/* SELECTED DATE + ACTIVITY */}

            <div className="mt-5 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">

              {/* SELECTED DATE */}

              <div className="rounded-[30px] bg-[#242321] p-6 text-white shadow-lg sm:p-7">

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-lg">
                  📅
                </div>

                <div className="mt-5 text-xs font-bold uppercase tracking-wider text-white/40">
                  {t("selectedDate")}
                </div>

                <h2 className="mt-2 text-3xl font-black leading-tight">
                  {formatSelectedDate()}
                </h2>

                <p className="mt-3 text-sm leading-6 text-white/50">
                  {isFutureDate(selectedDate)
                    ? t("futureOrderReminder")
                    : language === "kn"
                      ? "ಈ ದಿನಾಂಕದ ಬೇಕರಿ ಚಟುವಟಿಕೆಗಳನ್ನು ಇಲ್ಲಿ ನೋಡಬಹುದು."
                      : language === "hi"
                        ? "इस तारीख की बेकरी गतिविधियां यहां देख सकते हैं।"
                        : "You can view bakery activities for this date here."}
                </p>

                {isFutureDate(selectedDate) && (
                  <div className="mt-5 inline-flex rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-[#f3d8c7]">
                    {t("future")}
                  </div>
                )}

              </div>

              {/* ACTIVITY CARD */}

              <div className="rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6">

                <div className="flex items-start justify-between gap-3">

                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#a95735]">
                      {t("activityOverview")}
                    </div>

                    <h3 className="mt-2 text-xl font-black">
                      {formatSelectedDate()}
                    </h3>
                  </div>

                  <div className="flex h-11 min-w-11 items-center justify-center rounded-2xl bg-[#f7eee7] px-3 text-sm font-black text-[#a95735]">
                    {
                      getActivitiesForDate(
                        selectedDate,
                      ).length
                    }
                  </div>

                </div>

                {getActivitiesForDate(
                  selectedDate,
                ).length === 0 ? (
                  <div className="mt-5 rounded-[24px] bg-[#f8f5f1] p-8 text-center">

                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                      ◌
                    </div>

                    <p className="mt-4 text-sm font-black text-[#242321]">
                      {isFutureDate(selectedDate)
                        ? t("noOrdersPlanned")
                        : t("noActivityYet")}
                    </p>

                    {isFutureDate(selectedDate) && (
                      <button
                        onClick={() =>
                          router.push("/orders")
                        }
                        className="mt-4 rounded-xl bg-[#242321] px-4 py-2.5 text-xs font-bold text-white"
                      >
                        + {t("newOrder")}
                      </button>
                    )}

                  </div>
                ) : (
                  <div className="mt-5 space-y-3">

                    {getActivitiesForDate(
                      selectedDate,
                    ).map((activity) => (
                      <div
                        key={`${activity.type}-${activity.id}`}
                        className="flex items-start gap-3 rounded-[24px] border border-[#eee8e2] bg-[#fbfaf8] p-4 transition hover:bg-white hover:shadow-sm"
                      >

                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-black ${
                            activity.type === "order"
                              ? "bg-[#f7eee7] text-[#a95735]"
                              : activity.type === "expense"
                                ? "bg-[#fff4df] text-[#8c621d]"
                                : "bg-[#edf5ef] text-[#4e7659]"
                          }`}
                        >
                          {activity.type === "order"
                            ? "▣"
                            : activity.type === "expense"
                              ? "₹"
                              : "♙"}
                        </div>

                        <div className="min-w-0 flex-1">

                          <div className="flex flex-wrap items-start justify-between gap-2">

                            <h4 className="text-sm font-black">
                              {activity.title}
                            </h4>

                            {activity.amount !== undefined &&
                              activity.amount > 0 && (
                                <span className="text-xs font-black text-[#a95735]">
                                  ₹
                                  {activity.amount.toLocaleString(
                                    "en-IN",
                                  )}
                                </span>
                              )}

                          </div>

                          <p className="mt-1 text-xs leading-5 text-gray-500">
                            {activity.description}
                          </p>

                          <div className="mt-2 inline-flex rounded-full bg-[#f5f1ec] px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-[#756c65]">
                            {getActivityTypeLabel(
                              activity.type,
                            )}
                          </div>

                        </div>

                      </div>
                    ))}

                  </div>
                )}

              </div>

            </div>

            {/* BOTTOM SUMMARY */}

            <div className="mt-5 grid gap-5 md:grid-cols-2">

              <div className="rounded-[30px] bg-[#f7eee7] p-6">

                <div className="flex items-center justify-between">

                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#a95735]">
                      {t("bakeryHistory")}
                    </div>

                    <div className="mt-3 text-3xl font-black">
                      {orders.length}
                    </div>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-[#a95735]">
                    ▣
                  </div>

                </div>

                <p className="mt-3 text-xs text-gray-500">
                  {language === "kn"
                    ? "ನಿಮ್ಮ ಬೇಕರಿ ಕ್ಯಾಲೆಂಡರ್‌ನಲ್ಲಿ ದಾಖಲಾಗಿರುವ ಒಟ್ಟು ಆರ್ಡರ್‌ಗಳು."
                    : language === "hi"
                      ? "आपकी बेकरी कैलेंडर में दर्ज कुल ऑर्डर।"
                      : "Total orders recorded in your bakery calendar."}
                </p>

              </div>

              <div className="rounded-[30px] bg-[#242321] p-6 text-white">

                <div className="flex items-center justify-between">

                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-white/40">
                      {t("activityOverview")}
                    </div>

                    <div className="mt-3 text-3xl font-black">
                      {orders.length +
                        expenses.length +
                        customers.length}
                    </div>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-xl">
                    ✦
                  </div>

                </div>

                <p className="mt-3 text-xs text-white/50">
                  {language === "kn"
                    ? "ಆರ್ಡರ್‌ಗಳು, ವೆಚ್ಚಗಳು ಮತ್ತು ಗ್ರಾಹಕರ ದಾಖಲೆಗಳು."
                    : language === "hi"
                      ? "ऑर्डर, खर्च और ग्राहकों की दर्ज गतिविधियां।"
                      : "Orders, expenses and customers recorded."}
                </p>

              </div>

            </div>

            <div className="h-8 md:hidden" />

          </div>

        </section>
      </div>

      {/* =====================================================
          MOBILE DRAWER
      ===================================================== */}

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">

          <button
            onClick={() =>
              setMobileMenuOpen(false)
            }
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
                onClick={() =>
                  setMobileMenuOpen(false)
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f5f1ec] text-xl"
              >
                ×
              </button>

            </div>

            <div className="mt-7 space-y-2">

              {menuItems.map((item) => {
                const active =
                  activeTab === item.name;

                return (
                  <button
                    key={item.path}
                    onClick={() =>
                      handleNavigation(
                        item.name,
                      )
                    }
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition ${
                      active
                        ? "bg-[#242321] text-white shadow-md"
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

    </main>
  );
}

/* =========================================================
   CALENDAR STAT
========================================================= */

function CalendarStat({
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
  accent:
    | "brown"
    | "dark"
    | "gold"
    | "green";
}) {
  const accentClasses = {
    brown:
      "bg-[#f7eee7] text-[#a95735]",
    dark:
      "bg-[#f3f1ed] text-[#242321]",
    gold:
      "bg-[#fff4df] text-[#a96b19]",
    green:
      "bg-[#edf5ef] text-[#39734c]",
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

/* =========================================================
   LEGEND
========================================================= */

function LegendItem({
  color,
  label,
}: {
  color: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">

      <span
        className={`h-2.5 w-2.5 rounded-full ${color}`}
      />

      <span>{label}</span>

    </div>
  );
}