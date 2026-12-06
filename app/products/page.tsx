"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../lib/LanguageProvider";
import {
  loadBakeryRecords,
  saveBakeryRecord,
  deleteBakeryRecord,
} from "../lib/bakesmart-data";

type Product = {
  id: number;
  name: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
};

export default function ProductsPage() {
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();

  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [dataError, setDataError] = useState("");

  const [product, setProduct] = useState({
    name: "",
    category: "Cake",
    costPrice: "",
    sellingPrice: "",
  });

  const menuItems = [
    { name: "Dashboard", label: t("dashboard"), icon: "⌂", path: "/" },
    { name: "Orders", label: t("orders"), icon: "▣", path: "/orders" },
    { name: "Products", label: t("products"), icon: "◆", path: "/products" },
    { name: "Customers", label: t("customers"), icon: "♙", path: "/customers" },
    { name: "Tools", label: t("tools"), icon: "⌁", path: "/tools" },
    { name: "Expenses", label: t("expenses"), icon: "₹", path: "/expenses" },
    { name: "Reports", label: t("reports"), icon: "▥", path: "/reports" },
    { name: "Calendar", label: "Calendar", icon: "▣", path: "/calendar" },
    { name: "Settings", label: "Settings", icon: "⚙", path: "/settings" },
  ];

  // LOAD PRODUCTS ONLY FROM THE LOGGED-IN USER'S SUPABASE ACCOUNT
  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      setDataError("");

      try {
        const cloudProducts =
          await loadBakeryRecords<Product>("bakesmart_products");

        if (!cancelled) {
          setProducts(
            cloudProducts.sort((a, b) => b.id - a.id),
          );
        }
      } catch (error) {
        console.error("Products loading error:", error);

        if (!cancelled) {
          setDataError(
            error instanceof Error
              ? error.message
              : "Unable to load products. Please try again.",
          );

          setProducts([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  function goToPage(name: string) {
    const item = menuItems.find((menu) => menu.name === name);

    if (item) {
      setMobileMenuOpen(false);
      router.push(item.path);
    }
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    setProduct({
      ...product,
      [e.target.name]: e.target.value,
    });
  }

  async function saveProduct() {
    if (
      !product.name.trim() ||
      !product.costPrice ||
      !product.sellingPrice
    ) {
      alert(t("fillRequired"));
      return;
    }

    const newProduct: Product = {
      id: Date.now(),
      name: product.name.trim(),
      category: product.category,
      costPrice: Number(product.costPrice),
      sellingPrice: Number(product.sellingPrice),
    };

    setSaving(true);
    setDataError("");

    try {
      await saveBakeryRecord(
        "bakesmart_products",
        newProduct,
      );

      setProducts((previous) => [
        newProduct,
        ...previous,
      ]);

      setProduct({
        name: "",
        category: "Cake",
        costPrice: "",
        sellingPrice: "",
      });

      setShowForm(false);
    } catch (error) {
      console.error("Product save error:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Unable to save product.";

      setDataError(message);
      alert(`Product could not be saved: ${message}`);
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmed) return;

    setDeletingId(id);
    setDataError("");

    try {
      await deleteBakeryRecord(
        "bakesmart_products",
        id,
      );

      setProducts((previous) =>
        previous.filter((item) => item.id !== id),
      );
    } catch (error) {
      console.error("Product delete error:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Unable to delete product.";

      setDataError(message);
      alert(`Product could not be deleted: ${message}`);
    } finally {
      setDeletingId(null);
    }
  }

  const filteredProducts = products.filter((item) => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return true;

    return (
      item.name.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search)
    );
  });

  const totalProducts = products.length;

  const totalProfit = products.reduce(
    (sum, item) =>
      sum + (item.sellingPrice - item.costPrice),
    0,
  );

  const averageProfit =
    totalProducts > 0
      ? Math.round(totalProfit / totalProducts)
      : 0;

  const averageSellingPrice =
    totalProducts > 0
      ? Math.round(
          products.reduce(
            (sum, item) => sum + item.sellingPrice,
            0,
          ) / totalProducts,
        )
      : 0;

  function formatCurrency(value: number) {
    return `₹${value.toLocaleString("en-IN")}`;
  }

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
                const active = item.name === "Products";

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

        {/* MAIN */}

        <section className="flex-1 md:ml-[250px]">

          {/* MOBILE HEADER */}

          <header className="sticky top-0 z-30 border-b border-[#e7e0d8] bg-white/95 backdrop-blur md:hidden">
            <div className="flex items-center justify-between px-4 py-4">
              <div>
                <div className="text-xl font-black tracking-tight">
                  Bake<span className="text-[#a95735]">Smart</span>
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-gray-500">
                  {t("products")}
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

          {/* CONTENT */}

          <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-6 lg:px-8 lg:py-9">

            {/* DESKTOP HEADER */}

            <div className="mb-8 hidden items-start justify-between md:flex">
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-[#a95735]">
                  <span>✦</span>
                  <span>{t("welcomeBack")}</span>
                </div>

                <h1 className="mt-2 text-4xl font-black tracking-tight">
                  {t("products")}
                </h1>

                <p className="mt-2 max-w-xl text-sm text-gray-500">
                  {t("saveBakeryProduct")}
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
                  onClick={() => setShowForm(!showForm)}
                  className="rounded-2xl bg-[#242321] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
                >
                  {showForm ? t("close") : `+ ${t("addProduct")}`}
                </button>
              </div>
            </div>

            {/* MOBILE TITLE */}

            <div className="mb-5 md:hidden">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#a95735]">
                <span>✦</span>
                <span>{t("products")}</span>
              </div>

              <h1 className="mt-2 text-3xl font-black tracking-tight">
                {t("products")}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {t("saveBakeryProduct")}
              </p>
            </div>

            {/* CLOUD STATUS */}

            {dataError && (
              <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
                Products sync issue: {dataError}
              </div>
            )}

            {loading && (
              <div className="mb-5 rounded-2xl border border-[#eadfd6] bg-white p-4 text-sm font-semibold text-gray-500">
                Loading your bakery products...
              </div>
            )}

            {/* HERO */}

            <div className="overflow-hidden rounded-[30px] bg-[#242321] p-6 text-white shadow-lg sm:p-8">
              <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#d99b70]" />
                    BakeSmart Tools
                  </div>

                  <h2 className="mt-4 max-w-2xl text-2xl font-black leading-tight sm:text-3xl">
                    {t("products")}
                  </h2>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-white/50">
                    {t("saveBakeryProduct")}
                  </p>
                </div>

                <button
                  onClick={() => setShowForm(!showForm)}
                  className="w-full rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-[#242321] transition hover:bg-[#f5f1ec] sm:w-auto"
                >
                  {showForm ? t("close") : `+ ${t("addProduct")}`}
                </button>
              </div>
            </div>

            {/* STATS */}

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
              <StatCard
                title={t("products")}
                value={String(totalProducts)}
                subtitle={t("savedBakeryProducts")}
                icon="◆"
                accent="brown"
              />

              <StatCard
                title={t("estimatedProfit")}
                value={formatCurrency(totalProfit)}
                subtitle={t("basedOnRecordedData")}
                icon="↗"
                accent="green"
              />

              <StatCard
                title={t("profitPerProduct")}
                value={formatCurrency(averageProfit)}
                subtitle={t("basedOnRecordedData")}
                icon="₹"
                accent="gold"
              />

              <StatCard
                title={t("sellingPrice")}
                value={formatCurrency(averageSellingPrice)}
                subtitle={t("products")}
                icon="◆"
                accent="dark"
              />
            </div>

            {/* QUICK ACTIONS */}

            <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
              <div className="rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xl font-black">
                      {t("addProduct")}
                    </div>
                    <p className="mt-1 text-xs text-gray-400">
                      {t("saveBakeryProduct")}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f7eee7] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#a95735]">
                    Products
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <QuickAction
                    icon="＋"
                    title={t("addProduct")}
                    text={t("saveBakeryProduct")}
                    onClick={() => setShowForm(true)}
                  />

                  <QuickAction
                    icon="⌕"
                    title={t("searchProductCategory")}
                    text={t("savedBakeryProducts")}
                    onClick={() => {
                      const input = document.getElementById(
                        "product-search-input",
                      ) as HTMLInputElement | null;

                      input?.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                      });

                      input?.focus();
                    }}
                  />

                  <QuickAction
                    icon="₹"
                    title={t("profitPerProduct")}
                    text={t("calculateProductCost")}
                    onClick={() => {
                      document.getElementById("product-list")?.scrollIntoView({
                        behavior: "smooth",
                      });
                    }}
                  />

                  <QuickAction
                    icon="⌂"
                    title={t("dashboard")}
                    text={t("manageBakerySimple")}
                    onClick={() => router.push("/")}
                  />
                </div>
              </div>

              <div className="rounded-[30px] bg-[#242321] p-6 text-white shadow-sm sm:p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-lg">
                  ◆
                </div>

                <div className="mt-5 text-xs font-bold uppercase tracking-wider text-white/40">
                  {t("products")}
                </div>

                <h2 className="mt-3 text-2xl font-black leading-tight">
                  {t("saveBakeryProduct")}
                </h2>

                <p className="mt-3 text-sm leading-6 text-white/50">
                  {t("manageBakerySimple")}
                </p>

                <button
                  onClick={() => setShowForm(true)}
                  className="mt-6 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#242321] transition hover:bg-[#f5f1ec]"
                >
                  + {t("addProduct")}
                </button>
              </div>
            </div>

            {/* SEARCH */}

            <div
              id="product-search"
              className="mt-5 rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="text-xl font-black">
                    {t("products")}
                  </div>
                  <p className="mt-1 text-xs text-gray-400">
                    {t("savedBakeryProducts")}
                  </p>
                </div>

                <div className="relative w-full md:max-w-md">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    ⌕
                  </span>

                  <input
                    id="product-search-input"
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={t("searchProductCategory")}
                    className="h-12 w-full rounded-2xl border border-[#eee8e2] bg-[#fbfaf8] pl-11 pr-4 text-sm outline-none transition focus:border-[#242321]"
                  />
                </div>
              </div>

              {searchTerm.trim() !== "" && (
                <div className="mt-3 text-xs font-semibold text-gray-400">
                  {filteredProducts.length} {t("products")} found for "
                  {searchTerm}"
                </div>
              )}
            </div>

            {/* ADD PRODUCT FORM */}

            {showForm && (
              <div
                id="add-product"
                className="mt-5 overflow-hidden rounded-[30px] border border-[#eadfd6] bg-white shadow-sm"
              >
                <div className="rounded-t-[30px] bg-[#f7eee7] p-6 sm:p-7">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-[#a95735]">
                        Product Setup
                      </div>

                      <h2 className="mt-2 text-2xl font-black">
                        {t("addProduct")}
                      </h2>

                      <p className="mt-1 text-sm text-gray-500">
                        {t("saveBakeryProduct")}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white px-5 py-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        {t("profitPerProduct")}
                      </div>

                      <div className="mt-1 text-xl font-black">
                        {formatCurrency(
                          Math.max(
                            Number(product.sellingPrice || 0) -
                              Number(product.costPrice || 0),
                            0,
                          ),
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-7">
                  <div className="grid gap-5 md:grid-cols-2">
                    <Input
                      label={t("product")}
                      name="name"
                      placeholder="Chocolate Cake"
                      value={product.name}
                      onChange={handleChange}
                    />

                    <div>
                      <label className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-600">
                        {t("category")}
                      </label>

                      <select
                        name="category"
                        value={product.category}
                        onChange={handleChange}
                        className="h-12 w-full rounded-2xl border border-[#e7e0d8] bg-[#fbfaf8] px-4 text-sm font-medium outline-none focus:border-[#242321]"
                      >
                        <option value="Cake">Cake</option>
                        <option value="Cupcake">Cupcake</option>
                        <option value="Brownie">Brownie</option>
                        <option value="Cookies">Cookies</option>
                        <option value="Pastry">Pastry</option>
                        <option value="Bread">Bread</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <Input
                      label="Cost Price (₹)"
                      name="costPrice"
                      type="number"
                      placeholder="800"
                      value={product.costPrice}
                      onChange={handleChange}
                    />

                    <Input
                      label="Selling Price (₹)"
                      name="sellingPrice"
                      type="number"
                      placeholder="1500"
                      value={product.sellingPrice}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <PreviewBox
                      label={t("cost")}
                      value={formatCurrency(
                        Number(product.costPrice || 0),
                      )}
                    />

                    <PreviewBox
                      label={t("sellingPrice")}
                      value={formatCurrency(
                        Number(product.sellingPrice || 0),
                      )}
                    />

                    <PreviewBox
                      label={t("profit")}
                      value={formatCurrency(
                        Math.max(
                          Number(product.sellingPrice || 0) -
                            Number(product.costPrice || 0),
                          0,
                        ),
                      )}
                    />
                  </div>

                  <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-xs text-gray-400">
                      Enter product details and save it to your bakery catalog.
                    </div>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                      <button
                        onClick={() => {
                          setShowForm(false);
                          setProduct({
                            name: "",
                            category: "Cake",
                            costPrice: "",
                            sellingPrice: "",
                          });
                        }}
                        className="rounded-2xl border border-[#e7e0d8] bg-white px-6 py-3 text-sm font-bold text-[#242321] transition hover:bg-[#f5f1ec]"
                      >
                        {t("cancel")}
                      </button>

                      <button
                        onClick={saveProduct}
                        disabled={saving}
                        className="group flex min-w-[170px] items-center justify-center gap-2 rounded-2xl bg-[#242321] px-7 py-3.5 text-sm font-black text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1b1a19] hover:shadow-lg active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/10 text-xs">
                          ✓
                        </span>

                        <span>
                          {saving ? "Saving..." : "Save Product"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PRODUCT LIST */}

            <div id="product-list" className="mt-5">
              <div className="rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-xl font-black">
                      {t("products")}
                    </div>
                    <p className="mt-1 text-xs text-gray-400">
                      {t("savedBakeryProducts")}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f7eee7] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#a95735]">
                    {filteredProducts.length} {t("products")}
                  </div>
                </div>

                {loading ? (
                  <div className="mt-5 rounded-[24px] bg-[#f8f5f1] p-8 text-center text-sm text-gray-500">
                    Loading products...
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="mt-5 rounded-[24px] bg-[#f8f5f1] p-8 text-center sm:p-10">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                      🍰
                    </div>

                    <p className="mt-4 text-sm font-black">
                      {t("noProductsYet")}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {t("addFirstProduct")}
                    </p>

                    <button
                      onClick={() => setShowForm(true)}
                      className="mt-4 rounded-2xl bg-[#242321] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      + {t("addProduct")}
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {filteredProducts.map((item) => {
                      const profit =
                        item.sellingPrice - item.costPrice;

                      const margin =
                        item.sellingPrice > 0
                          ? Math.round(
                              (profit / item.sellingPrice) * 100,
                            )
                          : 0;

                      return (
                        <div
                          key={item.id}
                          className="group overflow-hidden rounded-[26px] border border-[#eee8e2] bg-[#fbfaf8] transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-sm"
                        >
                          <div className="p-5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f7eee7] text-lg font-black text-[#a95735]">
                                {getProductIcon(item.category)}
                              </div>

                              <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 shadow-sm">
                                {item.category}
                              </span>
                            </div>

                            <h3 className="mt-4 text-lg font-black">
                              {item.name}
                            </h3>
                          </div>

                          <div className="border-t border-[#eee8e2] p-5">
                            <div className="grid grid-cols-2 gap-3">
                              <PriceBox
                                label={t("cost")}
                                value={item.costPrice}
                              />

                              <PriceBox
                                label={t("sellingPrice")}
                                value={item.sellingPrice}
                              />
                            </div>

                            <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#f7eee7] px-4 py-3">
                              <div>
                                <div className="text-[10px] font-bold uppercase tracking-wider text-[#a95735]">
                                  {t("profit")}
                                </div>

                                <div className="mt-1 text-base font-black">
                                  {formatCurrency(profit)}
                                </div>
                              </div>

                              <div className="text-right">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                  Margin
                                </div>

                                <div className="mt-1 text-base font-black">
                                  {margin}%
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => deleteProduct(item.id)}
                              disabled={deletingId === item.id}
                              className="mt-4 w-full rounded-2xl border border-red-200 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              {deletingId === item.id
                                ? "Deleting..."
                                : t("delete")}
                            </button>
                          </div>
                        </div>
                      );
                    })}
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
                      {t("estimatedProfit")}
                    </div>

                    <div className="mt-3 text-3xl font-black">
                      {formatCurrency(totalProfit)}
                    </div>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-[#a95735]">
                    ↗
                  </div>
                </div>

                <p className="mt-3 text-xs text-gray-500">
                  {t("basedOnRecordedData")}
                </p>
              </div>

              <div className="rounded-[30px] border border-[#eadfd6] bg-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      {t("products")}
                    </div>

                    <div className="mt-3 text-3xl font-black">
                      {totalProducts}
                    </div>
                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f7eee7] text-xl text-[#a95735]">
                    ◆
                  </div>
                </div>

                <p className="mt-3 text-xs text-gray-400">
                  {t("savedBakeryProducts")}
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
                const active = item.name === "Products";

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

/* QUICK ACTION */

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
        <p className="text-sm font-black">{title}</p>
        <p className="mt-1 text-[11px] leading-4 text-gray-400">
          {text}
        </p>
      </div>
    </button>
  );
}

/* PREVIEW BOX */

function PreviewBox({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eadfd6] bg-[#fbfaf8] p-4">
      <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
        {label}
      </div>

      <div className="mt-1 text-lg font-black">
        {value}
      </div>
    </div>
  );
}

/* PRICE BOX */

function PriceBox({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-[#eee8e2] bg-white p-3">
      <div className="text-[9px] font-bold uppercase tracking-wider text-gray-400">
        {label}
      </div>

      <div className="mt-1 text-sm font-black">
        ₹{value.toLocaleString("en-IN")}
      </div>
    </div>
  );
}

/* INPUT */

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
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-black uppercase tracking-wide text-gray-600">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        className="h-12 w-full rounded-2xl border border-[#e7e0d8] bg-[#fbfaf8] px-4 text-sm outline-none transition focus:border-[#242321]"
      />
    </div>
  );
}

/* PRODUCT ICON */

function getProductIcon(category: string) {
  switch (category) {
    case "Cake":
      return "🍰";
    case "Cupcake":
      return "🧁";
    case "Brownie":
      return "🍫";
    case "Cookies":
      return "🍪";
    case "Pastry":
      return "🥐";
    case "Bread":
      return "🍞";
    default:
      return "◆";
  }
} 