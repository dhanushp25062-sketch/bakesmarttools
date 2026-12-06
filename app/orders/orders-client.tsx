"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../lib/LanguageProvider";
import {
  loadBakeryRecords,
  saveBakeryRecord,
  deleteBakeryRecord,
} from "../lib/bakesmart-data";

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

type Product = {
  id: number;
  name: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
};

type Customer = {
  id: number;
  name: string;
  phone: string;
  email: string;
  notes: string;
};

export default function OrdersPage() {
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [customerSearch, setCustomerSearch] = useState("");
  const [customerMode, setCustomerMode] = useState<
    "saved" | "other"
  >("saved");

  const [order, setOrder] = useState({
    customerName: "",
    phone: "",
    product: "",
    quantity: "1",
    total: "",
    advance: "",
    deliveryDate: "",
    status: "Pending",
    notes: "",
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

  // =====================================================
  // LOAD DATA FROM SUPABASE
  // =====================================================

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        setLoadingData(true);
        setDataError("");

        const [
          savedOrders,
          savedProducts,
          savedCustomers,
        ] = await Promise.all([
          loadBakeryRecords<Order>("bakesmart_orders"),
          loadBakeryRecords<Product>("bakesmart_products"),
          loadBakeryRecords<Customer>("bakesmart_customers"),
        ]);

        if (!active) return;

        setOrders(savedOrders);
        setProducts(savedProducts);
        setCustomers(savedCustomers);
      } catch (error) {
        if (!active) return;

        setDataError(
          error instanceof Error
            ? error.message
            : "Unable to load bakery data.",
        );
      } finally {
        if (active) {
          setLoadingData(false);
        }
      }
    }

    void loadData();

    return () => {
      active = false;
    };
  }, []);

  function goToPage(name: string) {
    const item = menuItems.find(
      (menu) => menu.name === name,
    );

    if (item) {
      setMobileMenuOpen(false);
      router.push(item.path);
    }
  }

  const balance =
    Number(order.total || 0) -
    Number(order.advance || 0);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) {
    setOrder({
      ...order,
      [e.target.name]: e.target.value,
    });
  }

  function selectSavedCustomer(
    customer: Customer,
  ) {
    setOrder({
      ...order,
      customerName: customer.name,
      phone: customer.phone,
    });

    setCustomerMode("saved");
  }

  function switchToOtherCustomer() {
    setCustomerMode("other");
    setCustomerSearch("");

    setOrder({
      ...order,
      customerName: "",
      phone: "",
    });
  }

  function switchToSavedCustomer() {
    setCustomerMode("saved");
    setCustomerSearch("");

    setOrder({
      ...order,
      customerName: "",
      phone: "",
    });
  }

  function resetOrderForm() {
    setOrder({
      customerName: "",
      phone: "",
      product: "",
      quantity: "1",
      total: "",
      advance: "",
      deliveryDate: "",
      status: "Pending",
      notes: "",
    });

    setCustomerSearch("");
    setCustomerMode("saved");
    setEditingId(null);
  }

  function cancelForm() {
    resetOrderForm();
    setShowForm(false);
  }

  // =====================================================
  // SAVE / UPDATE ORDER IN SUPABASE
  // =====================================================

  async function saveOrder() {
    if (
      !order.customerName.trim() ||
      !order.product.trim() ||
      !order.total
    ) {
      alert(t("fillRequired"));
      return;
    }

    if (savingOrder) return;

    const savedOrder: Order = {
      id: editingId ?? Date.now(),
      customerName: order.customerName.trim(),
      phone: order.phone,
      product: order.product,
      quantity: Number(order.quantity || 1),
      total: Number(order.total || 0),
      advance: Number(order.advance || 0),
      deliveryDate: order.deliveryDate,
      status: order.status,
      notes: order.notes,
    };

    try {
      setSavingOrder(true);
      setDataError("");

      await saveBakeryRecord<Order>(
        "bakesmart_orders",
        savedOrder,
      );

      if (editingId !== null) {
        setOrders((previousOrders) =>
          previousOrders.map((item) =>
            item.id === editingId
              ? savedOrder
              : item,
          ),
        );
      } else {
        setOrders((previousOrders) => [
          savedOrder,
          ...previousOrders,
        ]);
      }

      resetOrderForm();
      setShowForm(false);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to save order. Please try again.",
      );
    } finally {
      setSavingOrder(false);
    }
  }

  // =====================================================
  // DELETE ORDER FROM SUPABASE
  // =====================================================

  async function deleteOrder(id: number) {
    try {
      setDataError("");

      await deleteBakeryRecord(
        "bakesmart_orders",
        id,
      );

      setOrders((previousOrders) =>
        previousOrders.filter(
          (item) => item.id !== id,
        ),
      );

      if (editingId === id) {
        cancelForm();
      }
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to delete order. Please try again.",
      );
    }
  }

  // =====================================================
  // EDIT ORDER
  // =====================================================

  function editOrder(item: Order) {
    const savedCustomer =
      customers.some(
        (customer) =>
          customer.name === item.customerName &&
          customer.phone === item.phone,
      );

    setCustomerMode(
      savedCustomer ? "saved" : "other",
    );

    setCustomerSearch("");

    setOrder({
      customerName: item.customerName,
      phone: item.phone,
      product: item.product,
      quantity: String(item.quantity),
      total: String(item.total),
      advance: String(item.advance),
      deliveryDate: item.deliveryDate,
      status: item.status,
      notes: item.notes,
    });

    setEditingId(item.id);
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  const totalOrders = orders.length;

  const pendingOrders =
    orders.filter(
      (item) =>
        item.status === "Pending" ||
        item.status === "Confirmed",
    ).length;

  const preparingOrders =
    orders.filter(
      (item) =>
        item.status === "Preparing",
    ).length;

  // Completed orders = Delivered
  // Also supports older saved "Completed" status.
  const completedOrders =
    orders.filter((item) => {
      const status =
        String(item.status || "")
          .trim()
          .toLowerCase();

      return (
        status === "delivered" ||
        status === "completed" ||
        status === "complete" ||
        status === "done" ||
        status === "finished"
      );
    }).length;

  const totalRevenue =
    orders.reduce(
      (sum, item) =>
        sum + item.total,
      0,
    );

  const totalCollected =
    orders.reduce(
      (sum, item) =>
        sum + item.advance,
      0,
    );

  const totalBalance =
    Math.max(
      totalRevenue - totalCollected,
      0,
    );

  function getStatusLabel(
    status: string,
  ) {
    switch (status) {
      case "Pending":
        return t("pending");

      case "Confirmed":
        return t("confirmed");

      case "Preparing":
        return t("preparing");

      case "Ready":
        return t("ready");

      case "Delivered":
        return t("delivered");

      case "Cancelled":
        return t("cancelled");

      default:
        return status;
    }
  }

  const filteredOrders =
    orders.filter((item) => {
      const search =
        searchTerm.toLowerCase();

      const matchesSearch =
        item.customerName
          .toLowerCase()
          .includes(search) ||
        item.phone
          .toLowerCase()
          .includes(search) ||
        item.product
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    });

  const filteredCustomers =
    customers.filter(
      (customer) => {
        const search =
          customerSearch
            .toLowerCase()
            .trim();

        if (!search) {
          return true;
        }

        return (
          customer.name
            .toLowerCase()
            .includes(search) ||
          customer.phone
            .toLowerCase()
            .includes(search) ||
          customer.email
            .toLowerCase()
            .includes(search)
        );
      },
    );

  const activeLabel = t("orders");

  function formatCurrency(value: number) {
    return `₹${value.toLocaleString("en-IN")}`;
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
              Bake<span className="text-[#a95735]">Smart</span>
            </div>

            <div className="mt-1 text-xs font-medium text-gray-500">
              {t("tools")}
            </div>

          </div>

          <nav className="flex-1 px-4">

            <div className="space-y-2">

              {menuItems.map((item) => {

                const active =
                  item.name === "Orders";

                return (
                  <button
                    key={item.path}
                    onClick={() =>
                      goToPage(item.name)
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

                    <span>
                      {item.label}
                    </span>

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
            MAIN SECTION
        ===================================================== */}

        <section className="flex-1 md:ml-[250px]">

          {/* =================================================
              MOBILE HEADER
          ================================================= */}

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
                  type="button"
                  onClick={() =>
                    setMobileMenuOpen(true)
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#242321] text-lg text-white shadow-sm"
                  aria-label="Open menu"
                >
                  ☰
                </button>

              </div>

            </div>

          </header>

          {/* =================================================
              CONTENT
          ================================================= */}

          <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-6 lg:px-8 lg:py-9">

            {/* =================================================
                DESKTOP TOP HEADER
            ================================================= */}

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
                  {t("manageBakerySimple")}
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
                  onClick={() => {
                    if (showForm) {
                      cancelForm();
                    } else {
                      resetOrderForm();
                      setShowForm(true);
                    }
                  }}
                  className="rounded-2xl bg-[#242321] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
                >
                  {showForm
                    ? t("close")
                    : `+ ${t("newOrder")}`}
                </button>

              </div>

            </div>

            {/* =================================================
                MOBILE TITLE
            ================================================= */}

            <div className="mb-5 md:hidden">

              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#a95735]">
                <span>✦</span>

                <span>
                  {t("orders")}
                </span>

              </div>

              <h1 className="mt-2 text-3xl font-black tracking-tight">
                {activeLabel}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {t("manageBakerySimple")}
              </p>

            </div>

            {/* =================================================
                SUPABASE STATUS
            ================================================= */}

            {loadingData && (
              <div className="mb-5 rounded-2xl border border-[#eadfd6] bg-white px-5 py-4 text-sm font-semibold text-gray-500">
                Loading your bakery data...
              </div>
            )}

            {dataError && (
              <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-semibold text-red-700">
                Unable to load bakery data: {dataError}
              </div>
            )}

            {/* =================================================
                HERO
            ================================================= */}

            <div className="overflow-hidden rounded-[30px] bg-[#242321] p-6 text-white shadow-lg sm:p-8">

              <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">

                <div>

                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70">

                    <span className="h-1.5 w-1.5 rounded-full bg-[#d99b70]" />

                    BakeSmart Tools

                  </div>

                  <h2 className="mt-4 max-w-2xl text-2xl font-black leading-tight sm:text-3xl">
                    {t("orders")} 👋
                  </h2>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-white/50">
                    {t("manageBakerySimple")}
                  </p>

                </div>

                <button
                  onClick={() => {
                    if (showForm) {
                      cancelForm();
                    } else {
                      resetOrderForm();
                      setShowForm(true);
                    }
                  }}
                  className="w-full rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-[#242321] transition hover:bg-[#f5f1ec] sm:w-auto"
                >
                  {showForm
                    ? t("close")
                    : `+ ${t("newOrder")}`}
                </button>

              </div>

            </div>

            {/* =================================================
                STATS
            ================================================= */}

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">

              <StatCard
                title={t("totalOrders")}
                value={String(totalOrders)}
                subtitle={t("orders")}
                icon="▣"
                accent="brown"
              />

              <StatCard
                title={t("pending")}
                value={String(pendingOrders)}
                subtitle={t("orders")}
                icon="◷"
                accent="dark"
              />

              <StatCard
                title={t("preparing")}
                value={String(preparingOrders)}
                subtitle={t("orders")}
                icon="◌"
                accent="gold"
              />

              <StatCard
                title={t("balanceToCollect")}
                value={formatCurrency(totalBalance)}
                subtitle={t("amountToCollect")}
                icon="₹"
                accent="green"
              />

            </div>

            {/* =================================================
                QUICK ACTION / ORDER OVERVIEW
            ================================================= */}

            <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">

              <div className="rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6">

                <div className="flex items-start justify-between">

                  <div>

                    <div className="text-xl font-black">
                      {t("orderManagement")}
                    </div>

                    <p className="mt-1 text-xs text-gray-400">
                      {t("latestOrders")}
                    </p>

                  </div>

                  <div className="rounded-xl bg-[#f7eee7] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#a95735]">
                    {filteredOrders.length} {t("orders")}
                  </div>

                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">

                  <QuickAction
                    icon="＋"
                    title={t("newOrder")}
                    text={t("createFirstOrder")}
                    onClick={() => {
                      resetOrderForm();
                      setShowForm(true);
                    }}
                  />

                  <QuickAction
                    icon="⌕"
                    title={t("searchCustomerPhoneProduct")}
                    text={t("latestOrders")}
                    onClick={() => {
                      document
                        .getElementById("order-search")
                        ?.scrollIntoView({
                          behavior: "smooth",
                        });
                    }}
                  />

                  <QuickAction
                    icon="✓"
                    title={t("completedOrders")}
                    text={`${completedOrders} ${t("orders")}`}
                    onClick={() => {
                      setStatusFilter("Delivered");
                    }}
                  />

                  <QuickAction
                    icon="₹"
                    title={t("advancePaid")}
                    text={formatCurrency(totalCollected)}
                    onClick={() => {
                      setStatusFilter("All");
                    }}
                  />

                </div>

              </div>

              <div className="rounded-[30px] bg-[#242321] p-6 text-white shadow-sm sm:p-7">

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-lg">
                  ✦
                </div>

                <div className="mt-5 text-xs font-bold uppercase tracking-wider text-white/40">
                  {t("bakeSmartTools")}
                </div>

                <h2 className="mt-3 text-2xl font-black leading-tight">
                  {t("orders")}
                </h2>

                <p className="mt-3 text-sm leading-6 text-white/50">
                  {t("manageBakerySimple")}
                </p>

                <button
                  onClick={() => {
                    resetOrderForm();
                    setShowForm(true);
                  }}
                  className="mt-6 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#242321] transition hover:bg-[#f5f1ec]"
                >
                  + {t("newOrder")}
                </button>

              </div>

            </div>

            {/* =================================================
                SEARCH
            ================================================= */}

            <div
              id="order-search"
              className="mt-5 rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6"
            >

              <div className="flex items-start justify-between gap-4">

                <div>

                  <div className="text-xl font-black">
                    {t("searchCustomerPhoneProduct")}
                  </div>

                  <p className="mt-1 text-xs text-gray-400">
                    {filteredOrders.length} {t("orders")}
                  </p>

                </div>

                <div className="rounded-xl bg-[#f5f1ec] px-3 py-2 text-xs font-bold">
                  Filter
                </div>

              </div>

              <div className="mt-5 flex flex-col gap-3 lg:flex-row">

                <div className="relative flex-1">

                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    ⌕
                  </span>

                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) =>
                      setSearchTerm(e.target.value)
                    }
                    placeholder={t("searchCustomerPhoneProduct")}
                    className="h-12 w-full rounded-2xl border border-[#eee8e2] bg-[#fbfaf8] pl-11 pr-4 text-sm outline-none transition focus:border-[#242321]"
                  />

                </div>

                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value)
                  }
                  className="h-12 rounded-2xl border border-[#eee8e2] bg-[#fbfaf8] px-4 text-sm font-semibold outline-none focus:border-[#242321] lg:w-[230px]"
                >

                  <option value="All">
                    {t("allStatuses")}
                  </option>

                  <option value="Pending">
                    {t("pending")}
                  </option>

                  <option value="Confirmed">
                    {t("confirmed")}
                  </option>

                  <option value="Preparing">
                    {t("preparing")}
                  </option>

                  <option value="Ready">
                    {t("ready")}
                  </option>

                  <option value="Delivered">
                    {t("delivered")}
                  </option>

                  <option value="Cancelled">
                    {t("cancelled")}
                  </option>

                </select>

              </div>

            </div>

            {/* =================================================
                NEW ORDER FORM
            ================================================= */}

            {showForm && (
              <div className="mt-5 overflow-hidden rounded-[30px] border border-[#eadfd6] bg-white shadow-sm">

                <div className="bg-[#242321] px-6 py-7 text-white sm:px-8">

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div>

                      <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                        BakeSmart Tools
                      </div>

                      <h2 className="mt-2 text-2xl font-black">
                        {editingId !== null
                          ? "Edit Order"
                          : t("createNewOrder")}
                      </h2>

                      <p className="mt-1 text-sm text-white/50">
                        {t("addCustomerOrderDetails")}
                      </p>

                    </div>

                    <div className="rounded-2xl bg-white/10 px-4 py-3">

                      <div className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                        {t("balanceToCollect")}
                      </div>

                      <div className="mt-1 text-xl font-black">
                        {formatCurrency(
                          Math.max(balance, 0),
                        )}
                      </div>

                    </div>

                  </div>

                </div>

                <div className="p-6 md:p-8">

                  <div className="grid gap-5 md:grid-cols-2">

                    {/* CUSTOMER */}

                    <div className="md:col-span-2">

                      <label className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-500">
                        {t("customerName")}
                      </label>

                      <div className="mb-3 grid grid-cols-2 gap-2">

                        <button
                          type="button"
                          onClick={switchToSavedCustomer}
                          className={`rounded-2xl px-4 py-3 text-xs font-black transition ${
                            customerMode === "saved"
                              ? "bg-[#242321] text-white"
                              : "border border-[#eee8e2] bg-[#fbfaf8] text-gray-500"
                          }`}
                        >
                          Saved Customer
                        </button>

                        <button
                          type="button"
                          onClick={switchToOtherCustomer}
                          className={`rounded-2xl px-4 py-3 text-xs font-black transition ${
                            customerMode === "other"
                              ? "bg-[#242321] text-white"
                              : "border border-[#eee8e2] bg-[#fbfaf8] text-gray-500"
                          }`}
                        >
                          + Other / New Customer
                        </button>

                      </div>

                      {customerMode === "saved" && (
                        <div className="rounded-[24px] border border-[#eee8e2] bg-[#fbfaf8] p-3">

                          <div className="relative">

                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                              ⌕
                            </span>

                            <input
                              type="text"
                              value={customerSearch}
                              onChange={(e) =>
                                setCustomerSearch(e.target.value)
                              }
                              placeholder="Search saved customer by name or phone..."
                              className="h-11 w-full rounded-2xl border border-[#eee8e2] bg-white pl-11 pr-4 text-sm outline-none focus:border-[#242321]"
                            />

                          </div>

                          <div className="mt-2 max-h-[220px] overflow-y-auto">

                            {filteredCustomers.length === 0 ? (
                              <div className="px-3 py-4 text-center text-xs text-gray-400">
                                No saved customer found.
                              </div>
                            ) : (
                              <div className="space-y-1">

                                {filteredCustomers.map(
                                  (customer) => (
                                    <button
                                      key={customer.id}
                                      type="button"
                                      onClick={() =>
                                        selectSavedCustomer(customer)
                                      }
                                      className={`flex w-full items-center justify-between rounded-2xl px-3 py-3 text-left transition ${
                                        order.customerName === customer.name
                                          ? "bg-[#242321] text-white"
                                          : "hover:bg-white"
                                      }`}
                                    >

                                      <div className="min-w-0">

                                        <div className="truncate text-sm font-black">
                                          {customer.name}
                                        </div>

                                        <div
                                          className={`mt-1 text-xs ${
                                            order.customerName === customer.name
                                              ? "text-white/50"
                                              : "text-gray-400"
                                          }`}
                                        >
                                          {customer.phone}
                                        </div>

                                      </div>

                                      {order.customerName === customer.name && (
                                        <span className="ml-3 text-sm">
                                          ✓
                                        </span>
                                      )}

                                    </button>
                                  ),
                                )}

                              </div>
                            )}

                          </div>

                        </div>
                      )}

                      {customerMode === "other" && (
                        <div className="grid gap-4 rounded-[24px] border border-[#eee8e2] bg-[#fbfaf8] p-4 sm:grid-cols-2">

                          <Input
                            label="Customer Name"
                            name="customerName"
                            placeholder="Enter customer name"
                            value={order.customerName}
                            onChange={handleChange}
                          />

                          <Input
                            label={t("phoneNumber")}
                            name="phone"
                            placeholder={t("phoneNumber")}
                            value={order.phone}
                            onChange={handleChange}
                          />

                        </div>
                      )}

                      {customerMode === "saved" &&
                        order.customerName && (
                          <div className="mt-3 rounded-2xl bg-[#f7eee7] px-4 py-3 text-xs text-gray-500">

                            <div className="flex flex-wrap items-center justify-between gap-2">

                              <div>

                                <span className="font-black text-[#242321]">
                                  {order.customerName}
                                </span>

                                {order.phone && (
                                  <span className="ml-2">
                                    {order.phone}
                                  </span>
                                )}

                              </div>

                              <button
                                type="button"
                                onClick={switchToOtherCustomer}
                                className="font-black text-[#242321] underline"
                              >
                                Use other customer
                              </button>

                            </div>

                          </div>
                        )}

                    </div>

                    {/* PRODUCT */}

                    <div>

                      <label className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-500">
                        {t("product")}
                      </label>

                      <select
                        name="product"
                        value={order.product}
                        onChange={handleChange}
                        className="h-12 w-full rounded-2xl border border-[#eee8e2] bg-[#fbfaf8] px-4 text-sm font-medium outline-none transition focus:border-[#242321]"
                      >

                        <option value="">
                          {products.length > 0
                            ? "Select a product"
                            : "No products available"}
                        </option>

                        {products.map((product) => (
                          <option
                            key={product.id}
                            value={product.name}
                          >
                            {product.name}
                          </option>
                        ))}

                      </select>

                      {products.length === 0 && (
                        <p className="mt-2 text-xs text-gray-400">
                          Add a product from the Products page first.
                        </p>
                      )}

                    </div>

                    <Input
                      label={t("quantity")}
                      name="quantity"
                      type="number"
                      placeholder="1"
                      value={order.quantity}
                      onChange={handleChange}
                    />

                    <Input
                      label={`${t("totalAmount")} (₹)`}
                      name="total"
                      type="number"
                      placeholder="2500"
                      value={order.total}
                      onChange={handleChange}
                    />

                    <Input
                      label={`${t("advancePaid")} (₹)`}
                      name="advance"
                      type="number"
                      placeholder="1000"
                      value={order.advance}
                      onChange={handleChange}
                    />

                    <Input
                      label={t("deliveryPickupDate")}
                      name="deliveryDate"
                      type="date"
                      value={order.deliveryDate}
                      onChange={handleChange}
                    />

                    <div>

                      <label className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-500">
                        {t("orderStatus")}
                      </label>

                      <select
                        name="status"
                        value={order.status}
                        onChange={handleChange}
                        className="h-12 w-full rounded-2xl border border-[#eee8e2] bg-[#fbfaf8] px-4 text-sm font-medium outline-none focus:border-[#242321]"
                      >

                        <option value="Pending">
                          {t("pending")}
                        </option>

                        <option value="Confirmed">
                          {t("confirmed")}
                        </option>

                        <option value="Preparing">
                          {t("preparing")}
                        </option>

                        <option value="Ready">
                          {t("ready")}
                        </option>

                        <option value="Delivered">
                          {t("delivered")}
                        </option>

                        <option value="Cancelled">
                          {t("cancelled")}
                        </option>

                      </select>

                    </div>

                    <div className="md:col-span-2">

                      <label className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-500">
                        {t("notes")}
                      </label>

                      <textarea
                        name="notes"
                        value={order.notes}
                        onChange={handleChange}
                        placeholder="Cake message, delivery instructions, etc."
                        rows={4}
                        className="w-full rounded-2xl border border-[#eee8e2] bg-[#fbfaf8] px-4 py-3 text-sm outline-none focus:border-[#242321]"
                      />

                    </div>

                  </div>

                  <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

                    <button
                      type="button"
                      onClick={cancelForm}
                      disabled={savingOrder}
                      className="rounded-2xl border border-[#eee8e2] px-6 py-3 text-sm font-bold transition hover:bg-[#f5f1ec] disabled:opacity-50"
                    >
                      {t("cancel")}
                    </button>

                    <button
                      type="button"
                      onClick={saveOrder}
                      disabled={savingOrder}
                      className="rounded-2xl bg-[#242321] px-7 py-3 text-sm font-black text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingOrder
                        ? "Saving..."
                        : editingId !== null
                          ? "Update Order"
                          : t("saveOrder")}
                    </button>

                  </div>

                </div>

              </div>
            )}

            {/* =================================================
                ORDERS LIST
            ================================================= */}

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

                <div className="rounded-xl bg-[#f7eee7] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#a95735]">
                  {filteredOrders.length} {t("orders")}
                </div>

              </div>

              {filteredOrders.length === 0 ? (

                <div className="mt-5 rounded-[24px] bg-[#f8f5f1] p-8 text-center sm:p-10">

                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                    📦
                  </div>

                  <p className="mt-4 text-sm font-black">
                    {orders.length === 0
                      ? t("noOrdersYet")
                      : t("noMatchingOrders")}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {orders.length === 0
                      ? t("createFirstOrder")
                      : t("tryAnotherSearch")}
                  </p>

                  {orders.length === 0 && (
                    <button
                      onClick={() => {
                        resetOrderForm();
                        setShowForm(true);
                      }}
                      className="mt-4 rounded-2xl bg-[#242321] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      + {t("newOrder")}
                    </button>
                  )}

                </div>

              ) : (

                <div className="mt-5 space-y-3">

                  {filteredOrders.map((item) => {

                    const itemBalance =
                      Math.max(
                        item.total - item.advance,
                        0,
                      );

                    return (
                      <div
                        key={item.id}
                        className="overflow-hidden rounded-[24px] border border-[#eee8e2] bg-[#fbfaf8] transition hover:bg-white hover:shadow-sm"
                      >

                        {/* DESKTOP */}

                        <div className="hidden lg:grid lg:grid-cols-[1.5fr_1.1fr_1fr_1fr_auto] lg:items-center lg:gap-6 lg:p-5">

                          <div className="min-w-0">

                            <div className="flex items-center gap-3">

                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f5eee8] text-sm font-black text-[#a95735]">
                                {item.customerName
                                  ? item.customerName
                                      .slice(0, 1)
                                      .toUpperCase()
                                  : "?"}
                              </div>

                              <div className="min-w-0">

                                <h3 className="truncate text-sm font-black">
                                  {item.customerName}
                                </h3>

                                <p className="mt-1 truncate text-xs text-gray-400">
                                  {item.phone || item.product}
                                </p>

                              </div>

                            </div>

                          </div>

                          <div>

                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                              {t("product")}
                            </p>

                            <p className="mt-1 truncate text-sm font-bold">
                              {item.product}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              × {item.quantity}
                            </p>

                          </div>

                          <div>

                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                              {t("totalAmount")}
                            </p>

                            <p className="mt-1 text-sm font-black">
                              {formatCurrency(item.total)}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {t("advancePaid")}:{" "}
                              {formatCurrency(item.advance)}
                            </p>

                          </div>

                          <div>

                            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                              {t("balanceToCollect")}
                            </p>

                            <p className="mt-1 text-sm font-black">
                              {formatCurrency(itemBalance)}
                            </p>

                            {item.deliveryDate && (
                              <p className="mt-1 text-xs text-gray-400">
                                📅 {item.deliveryDate}
                              </p>
                            )}

                          </div>

                          <div className="flex items-center gap-2">

                            <StatusBadge
                              status={getStatusLabel(item.status)}
                              rawStatus={item.status}
                            />

                            <button
                              onClick={() => editOrder(item)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#eee8e2] text-sm font-bold hover:bg-[#f5f1ec]"
                              title={t("edit")}
                            >
                              ✎
                            </button>

                            <button
                              onClick={() => deleteOrder(item.id)}
                              className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 text-sm font-bold text-red-600 hover:bg-red-50"
                              title={t("delete")}
                            >
                              ×
                            </button>

                          </div>

                        </div>

                        {/* MOBILE */}

                        <div className="p-5 lg:hidden">

                          <div className="flex items-start justify-between gap-4">

                            <div className="flex min-w-0 items-center gap-3">

                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f5eee8] text-sm font-black text-[#a95735]">
                                {item.customerName
                                  ? item.customerName
                                      .slice(0, 1)
                                      .toUpperCase()
                                  : "?"}
                              </div>

                              <div className="min-w-0">

                                <h3 className="truncate text-sm font-black">
                                  {item.customerName}
                                </h3>

                                <p className="mt-1 truncate text-xs text-gray-400">
                                  {item.phone || item.product}
                                </p>

                              </div>

                            </div>

                            <StatusBadge
                              status={getStatusLabel(item.status)}
                              rawStatus={item.status}
                            />

                          </div>

                          <div className="mt-5 rounded-2xl bg-[#f5f1ec] p-4">

                            <div className="flex items-center justify-between">

                              <div>

                                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                  {t("product")}
                                </div>

                                <div className="mt-1 text-sm font-black">
                                  {item.product}
                                </div>

                              </div>

                              <div className="text-right">

                                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                  Qty
                                </div>

                                <div className="mt-1 font-black">
                                  × {item.quantity}
                                </div>

                              </div>

                            </div>

                          </div>

                          <div className="mt-4 grid grid-cols-3 gap-3">

                            <Amount
                              label={t("totalAmount")}
                              value={item.total}
                            />

                            <Amount
                              label={t("advancePaid")}
                              value={item.advance}
                            />

                            <Amount
                              label={t("balanceToCollect")}
                              value={itemBalance}
                            />

                          </div>

                          {item.deliveryDate && (
                            <div className="mt-4 rounded-2xl border border-[#eee8e2] bg-white px-4 py-3 text-xs font-semibold text-gray-500">
                              📅 {item.deliveryDate}
                            </div>
                          )}

                          {item.notes && (
                            <div className="mt-3 rounded-2xl bg-[#f5f1ec] px-4 py-3 text-xs leading-5 text-gray-500">
                              <strong>
                                {t("notes")}:
                              </strong>{" "}
                              {item.notes}
                            </div>
                          )}

                          <div className="mt-4 flex gap-2">

                            <button
                              onClick={() => editOrder(item)}
                              className="flex-1 rounded-2xl border border-[#eee8e2] bg-white py-2.5 text-sm font-bold"
                            >
                              {t("edit")}
                            </button>

                            <button
                              onClick={() => deleteOrder(item.id)}
                              className="flex-1 rounded-2xl border border-red-200 py-2.5 text-sm font-bold text-red-600"
                            >
                              {t("delete")}
                            </button>

                          </div>

                        </div>

                        {item.notes && (
                          <div className="hidden border-t border-[#eee8e2] px-5 py-3 text-xs text-gray-500 lg:block">
                            <strong>
                              {t("notes")}:
                            </strong>{" "}
                            {item.notes}
                          </div>
                        )}

                      </div>
                    );
                  })}

                </div>

              )}

            </div>

            {/* =================================================
                BOTTOM SUMMARY
            ================================================= */}

            <div className="mt-5 grid gap-5 md:grid-cols-2">

              <div className="rounded-[30px] bg-[#f7eee7] p-6">

                <div className="flex items-center justify-between">

                  <div>

                    <div className="text-xs font-bold uppercase tracking-wider text-[#a95735]">
                      {t("totalAmount")}
                    </div>

                    <div className="mt-3 text-3xl font-black">
                      {formatCurrency(totalRevenue)}
                    </div>

                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-[#a95735]">
                    ₹
                  </div>

                </div>

                <p className="mt-3 text-xs text-gray-500">
                  {totalOrders} {t("orders")}
                </p>

              </div>

              <div className="rounded-[30px] border border-[#eadfd6] bg-white p-6">

                <div className="flex items-center justify-between">

                  <div>

                    <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      {t("advancePaid")}
                    </div>

                    <div className="mt-3 text-3xl font-black">
                      {formatCurrency(totalCollected)}
                    </div>

                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7eee7] text-xl text-[#a95735]">
                    ✓
                  </div>

                </div>

                <p className="mt-3 text-xs text-gray-400">
                  {t("balanceToCollect")}:{" "}
                  {formatCurrency(totalBalance)}
                </p>

              </div>

            </div>

            <div className="h-8 md:hidden" />

          </div>

        </section>
      </div>

      {/* =====================================================
          MOBILE RIGHT DRAWER
      ===================================================== */}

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
                  Bake<span className="text-[#a95735]">Smart</span>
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

                const active =
                  item.name === "Orders";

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

                    <span>
                      {item.label}
                    </span>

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
   QUICK ACTION
========================================================= */

function QuickAction({
  icon,
  title,
  text,
  onClick,
}: {
  icon: string;
  title: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-4 rounded-2xl border border-[#eee8e2] bg-[#fbfaf8] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#dfd3ca] hover:bg-white hover:shadow-sm"
    >

      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f5eee8] text-base font-black text-[#a95735] transition group-hover:bg-[#242321] group-hover:text-white">
        {icon}
      </div>

      <div className="min-w-0">

        <p className="text-sm font-black">
          {title}
        </p>

        <p className="mt-1 text-[11px] leading-4 text-gray-400">
          {text}
        </p>

      </div>

    </button>
  );
}

/* =========================================================
   INPUT
========================================================= */

function Input({
  label,
  name,
  placeholder,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  name: string;
  placeholder?: string;
  value: string;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => void;
  type?: string;
}) {
  return (
    <div>

      <label className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-500">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        className="h-12 w-full rounded-2xl border border-[#eee8e2] bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#242321]"
      />

    </div>
  );
}

/* =========================================================
   AMOUNT
========================================================= */

function Amount({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="min-w-0">

      <p className="truncate text-[9px] font-bold uppercase tracking-wider text-gray-400">
        {label}
      </p>

      <p className="mt-1 truncate text-sm font-black">
        ₹
        {value.toLocaleString("en-IN")}
      </p>

    </div>
  );
}

/* =========================================================
   STATUS
========================================================= */

function StatusBadge({
  status,
  rawStatus,
}: {
  status: string;
  rawStatus: string;
}) {
  let className =
    "bg-[#f3f1ed] text-[#666158]";

  if (rawStatus === "Pending") {
    className =
      "bg-[#fff4df] text-[#a96b19]";
  }

  if (rawStatus === "Confirmed") {
    className =
      "bg-[#eef3f8] text-[#47627a]";
  }

  if (rawStatus === "Preparing") {
    className =
      "bg-[#f3eef9] text-[#76539a]";
  }

  if (rawStatus === "Ready") {
    className =
      "bg-[#eef0fb] text-[#5661a5]";
  }

  if (
    rawStatus === "Delivered" ||
    rawStatus === "Completed" ||
    rawStatus === "Complete" ||
    rawStatus === "Done" ||
    rawStatus === "Finished"
  ) {
    className =
      "bg-[#edf5ef] text-[#39734c]";
  }

  if (rawStatus === "Cancelled") {
    className =
      "bg-[#fceeee] text-[#a94442]";
  }

  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wide ${className}`}
    >
      {status}
    </span>
  );
}