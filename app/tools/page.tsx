"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../lib/LanguageProvider";

type Unit = "kg" | "g" | "l" | "ml" | "pcs";

type Ingredient = {
  name: string;
  purchaseQty: string;
  purchaseUnit: Unit;
  purchasePrice: string;
  usedQty: string;
  usedUnit: Unit;
};

const ingredientOptions = [
  { value: "flour", key: "flour" },
  { value: "sugar", key: "sugar" },
  { value: "butter", key: "butter" },
  { value: "egg", key: "egg" },
  { value: "milk", key: "milk" },
  { value: "cream", key: "cream" },
  { value: "cocoaPowder", key: "cocoaPowder" },
  { value: "maida", key: "maida" },
  { value: "oil", key: "oil" },
  { value: "bakingPowder", key: "bakingPowder" },
  { value: "bakingSoda", key: "bakingSoda" },
  { value: "vanillaEssence", key: "vanillaEssence" },
  { value: "other", key: "other" },
] as const;

const emptyIngredient = (): Ingredient => ({
  name: "flour",
  purchaseQty: "",
  purchaseUnit: "kg",
  purchasePrice: "",
  usedQty: "",
  usedUnit: "g",
});

function convertToBaseUnit(qty: number, unit: Unit) {
  if (unit === "kg") return qty * 1000;
  if (unit === "l") return qty * 1000;
  return qty;
}

function calculateIngredientCost(item: Ingredient) {
  const purchaseQty = Number(item.purchaseQty) || 0;
  const purchasePrice = Number(item.purchasePrice) || 0;
  const usedQty = Number(item.usedQty) || 0;

  if (
    purchaseQty <= 0 ||
    purchasePrice <= 0 ||
    usedQty <= 0
  ) {
    return 0;
  }

  if (item.purchaseUnit === "pcs") {
    return (purchasePrice / purchaseQty) * usedQty;
  }

  const purchaseBase = convertToBaseUnit(
    purchaseQty,
    item.purchaseUnit,
  );

  const usedBase = convertToBaseUnit(
    usedQty,
    item.usedUnit,
  );

  if (purchaseBase <= 0) return 0;

  return (purchasePrice / purchaseBase) * usedBase;
}

/* =========================================================
   SMALL UI COMPONENTS
========================================================= */

function FieldLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <label className="mb-2 block text-sm font-bold text-[#242321]">
      {children}
    </label>
  );
}

function NumberInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="number"
      min="0"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-2xl border border-[#e7e0d8] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#242321] focus:ring-1 focus:ring-[#242321]"
    />
  );
}

function UnitSelect({
  value,
  onChange,
}: {
  value: Unit;
  onChange: (value: Unit) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) =>
        onChange(e.target.value as Unit)
      }
      className="rounded-2xl border border-[#e7e0d8] bg-white px-3 py-3.5 text-sm font-semibold outline-none focus:border-[#242321]"
    >
      <option value="kg">kg</option>
      <option value="g">g</option>
      <option value="l">l</option>
      <option value="ml">ml</option>
      <option value="pcs">pcs</option>
    </select>
  );
}

function CostBox({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-[#e7e0d8] bg-[#f8f5f1] p-4">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-lg font-black text-[#242321]">
        ₹{value.toFixed(2)}
      </p>
    </div>
  );
}

function MiniResult({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[24px] border border-[#eadfd6] bg-[#fbfaf8] p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
        {label}
      </p>

      <p className="mt-3 text-2xl font-black text-[#242321]">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   MAIN TOOLS PAGE
========================================================= */

export default function ToolsPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  const [activeTool, setActiveTool] = useState<
    "ingredient" | "cake" | "batch"
  >("ingredient");

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const [ingredients, setIngredients] = useState<
    Ingredient[]
  >([emptyIngredient()]);

  const [packagingCost, setPackagingCost] =
    useState("");

  const [gasCost, setGasCost] = useState("");

  const [deliveryCost, setDeliveryCost] =
    useState("");

  const [otherCost, setOtherCost] = useState("");

  const [labourCost, setLabourCost] =
    useState("");

  const [overheadCost, setOverheadCost] =
    useState("");

  const [sellingPrice, setSellingPrice] =
    useState("");

  const [batchProductName, setBatchProductName] =
    useState("");

  const [pieces, setPieces] = useState("");

  const [batchPackaging, setBatchPackaging] =
    useState("");

  const [batchOther, setBatchOther] =
    useState("");

  /* =====================================================
     CALCULATIONS
  ===================================================== */

  const totalIngredientCost =
    ingredients.reduce(
      (total, item) =>
        total + calculateIngredientCost(item),
      0,
    );

  const cakeTotalCost =
    totalIngredientCost +
    Number(packagingCost || 0) +
    Number(gasCost || 0) +
    Number(deliveryCost || 0) +
    Number(otherCost || 0) +
    Number(labourCost || 0) +
    Number(overheadCost || 0);

  const estimatedProfit =
    Number(sellingPrice || 0) -
    cakeTotalCost;

  const actualMargin =
    Number(sellingPrice || 0) > 0
      ? (estimatedProfit /
          Number(sellingPrice)) *
        100
      : 0;

  const batchTotalCost =
    totalIngredientCost +
    Number(batchPackaging || 0) +
    Number(batchOther || 0);

  const costPerPiece =
    Number(pieces || 0) > 0
      ? batchTotalCost / Number(pieces)
      : 0;

  /* =====================================================
     INGREDIENT FUNCTIONS
  ===================================================== */

  function updateIngredient(
    index: number,
    field: keyof Ingredient,
    value: string,
  ) {
    setIngredients((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );
  }

  function addIngredient() {
    setIngredients((prev) => [
      ...prev,
      emptyIngredient(),
    ]);
  }

  function removeIngredient(index: number) {
    setIngredients((prev) =>
      prev.filter((_, i) => i !== index),
    );
  }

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

  function handleNavigation(path: string) {
    setMobileMenuOpen(false);
    router.push(path);
  }

  return (
    <main className="min-h-screen bg-[#f8f5f1] text-[#242321]">
      <div className="flex min-h-screen">

        {/* =================================================
            DESKTOP SIDEBAR
        ================================================= */}

        <aside className="fixed left-0 top-0 hidden h-screen w-[250px] border-r border-[#e7e0d8] bg-white md:flex md:flex-col">

          <div className="px-6 py-7">

            <div className="text-2xl font-black tracking-tight">
              Bake<span className="text-[#a95735]">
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
                  item.name === "Tools";

                return (
                  <button
                    key={item.path}
                    onClick={() =>
                      handleNavigation(
                        item.path,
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

                    <span>
                      {item.label}
                    </span>

                  </button>
                );

              })}

            </div>

          </nav>

          {/* BAKERY CARD */}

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

        {/* =================================================
            MAIN
        ================================================= */}

        <section className="flex-1 md:ml-[250px]">

          {/* =================================================
              MOBILE HEADER
          ================================================= */}

          <header className="sticky top-0 z-30 border-b border-[#e7e0d8] bg-white/95 backdrop-blur md:hidden">

            <div className="flex items-center justify-between px-4 py-4">

              <div>

                <div className="text-xl font-black tracking-tight">
                  Bake<span className="text-[#a95735]">
                    Smart
                  </span>
                </div>

                <div className="mt-0.5 text-[11px] font-medium text-gray-500">
                  {t("tools")}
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
                  aria-label="Open menu"
                >
                  ☰
                </button>

              </div>

            </div>

          </header>

          {/* =================================================
              MOBILE DRAWER
          ================================================= */}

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
                      Bake<span className="text-[#a95735]">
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
                      item.name === "Tools";

                    return (
                      <button
                        key={item.path}
                        onClick={() =>
                          handleNavigation(
                            item.path,
                          )
                        }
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

          {/* =================================================
              PAGE CONTENT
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
                  {t("tools")}
                </h1>

                <p className="mt-2 max-w-xl text-sm text-gray-500">
                  {t("bakeryCalculatorsDescription")}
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
                    setActiveTool(
                      "ingredient",
                    )
                  }
                  className="rounded-2xl bg-[#242321] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
                >
                  + {t("addIngredient")}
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
                  {t("tools")}
                </span>
              </div>

              <h1 className="mt-2 text-3xl font-black tracking-tight">
                {t("bakeryCalculators")}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {t("bakeryCalculatorsDescription")}
              </p>

            </div>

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
                    {t("bakeryCalculators")}
                  </h2>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-white/50">
                    {t("bakeryCalculatorsDescription")}
                  </p>

                </div>

                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-white/10 text-3xl">
                  ⌁
                </div>

              </div>

            </div>

            {/* =================================================
                STATS
            ================================================= */}

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">

              <StatCard
                title={t(
                  "ingredientCalculator",
                )}
                value={ingredients.length.toString()}
                subtitle="Ingredients added"
                icon="🧾"
                accent="brown"
              />

              <StatCard
                title={t(
                  "totalIngredientCost",
                )}
                value={`₹${totalIngredientCost.toFixed(
                  2,
                )}`}
                subtitle="Current calculation"
                icon="₹"
                accent="dark"
              />

              <StatCard
                title={t("costPerPiece")}
                value={`₹${costPerPiece.toFixed(
                  2,
                )}`}
                subtitle="Batch calculation"
                icon="↗"
                accent="gold"
              />

              <StatCard
                title={t("estimatedProfit")}
                value={`₹${estimatedProfit.toFixed(
                  2,
                )}`}
                subtitle="Cake pricing"
                icon="✓"
                accent="green"
              />

            </div>

            {/* =================================================
                QUICK TOOL SELECTOR
            ================================================= */}

            <div className="mt-5 rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6">

              <div className="flex items-start justify-between">

                <div>

                  <div className="text-xl font-black">
                    {t("tools")}
                  </div>

                  <p className="mt-1 text-xs text-gray-400">
                    Choose a calculator to work with
                  </p>

                </div>

                <div className="hidden rounded-xl bg-[#f7eee7] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#a95735] sm:block">
                  3 Calculators
                </div>

              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-3">

                <ToolSelector
                  active={
                    activeTool ===
                    "ingredient"
                  }
                  icon="🧾"
                  title={t(
                    "ingredientCalculator",
                  )}
                  description={t(
                    "ingredientCalculatorDescription",
                  )}
                  onClick={() =>
                    setActiveTool(
                      "ingredient",
                    )
                  }
                />

                <ToolSelector
                  active={
                    activeTool === "cake"
                  }
                  icon="🎂"
                  title={t(
                    "cakePricing",
                  )}
                  description={t(
                    "cakePricingDescription",
                  )}
                  onClick={() =>
                    setActiveTool("cake")
                  }
                />

                <ToolSelector
                  active={
                    activeTool ===
                    "batch"
                  }
                  icon="📦"
                  title={t(
                    "batchCosting",
                  )}
                  description={t(
                    "batchCostingDescription",
                  )}
                  onClick={() =>
                    setActiveTool(
                      "batch",
                    )
                  }
                />

              </div>

            </div>

            {/* =================================================
                INGREDIENT CALCULATOR
            ================================================= */}

            {activeTool ===
              "ingredient" && (

              <section className="mt-5">

                <div className="rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6 lg:p-8">

                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                    <div>

                      <div className="inline-flex items-center rounded-full bg-[#f7eee7] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#a95735]">
                        Ingredient Costing
                      </div>

                      <h3 className="mt-3 text-2xl font-black">
                        {t(
                          "ingredientCostCalculator",
                        )}
                      </h3>

                      <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                        {t(
                          "ingredientCostDescription",
                        )}
                      </p>

                    </div>

                    <div className="rounded-2xl bg-[#242321] px-5 py-4 text-white">

                      <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                        {t(
                          "totalIngredientCost",
                        )}
                      </p>

                      <p className="mt-1 text-xl font-black">
                        ₹
                        {totalIngredientCost.toFixed(
                          2,
                        )}
                      </p>

                    </div>

                  </div>

                  {/* DESKTOP TABLE */}

                  <div className="mt-8 hidden overflow-x-auto md:block">

                    <table className="w-full min-w-[900px]">

                      <thead>

                        <tr className="border-b border-[#e7e0d8] text-left">

                          <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t(
                              "ingredient",
                            )}
                          </th>

                          <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t(
                              "purchaseQty",
                            )}
                          </th>

                          <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t(
                              "purchaseUnit",
                            )}
                          </th>

                          <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t(
                              "purchasePrice",
                            )}
                          </th>

                          <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t(
                              "usedQty",
                            )}
                          </th>

                          <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t(
                              "usedUnit",
                            )}
                          </th>

                          <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t(
                              "costUsed",
                            )}
                          </th>

                          <th className="pb-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            {t(
                              "removeIngredient",
                            )}
                          </th>

                        </tr>

                      </thead>

                      <tbody>

                        {ingredients.map(
                          (
                            item,
                            index,
                          ) => (

                            <tr
                              key={
                                index
                              }
                              className="border-b border-[#f0ebe5]"
                            >

                              <td className="py-4 pr-3">

                                <select
                                  value={
                                    item.name
                                  }
                                  onChange={(
                                    e,
                                  ) =>
                                    updateIngredient(
                                      index,
                                      "name",
                                      e
                                        .target
                                        .value,
                                    )
                                  }
                                  className="w-full rounded-2xl border border-[#e7e0d8] bg-white px-4 py-3 text-sm outline-none focus:border-[#242321]"
                                >

                                  {ingredientOptions.map(
                                    (
                                      option,
                                    ) => (

                                      <option
                                        key={
                                          option.value
                                        }
                                        value={
                                          option.value
                                        }
                                      >
                                        {t(
                                          option.key,
                                        )}
                                      </option>

                                    ),
                                  )}

                                </select>

                              </td>

                              <td className="py-4 pr-3">

                                <NumberInput
                                  value={
                                    item.purchaseQty
                                  }
                                  onChange={(
                                    value,
                                  ) =>
                                    updateIngredient(
                                      index,
                                      "purchaseQty",
                                      value,
                                    )
                                  }
                                  placeholder="1"
                                />

                              </td>

                              <td className="py-4 pr-3">

                                <UnitSelect
                                  value={
                                    item.purchaseUnit
                                  }
                                  onChange={(
                                    value,
                                  ) =>
                                    updateIngredient(
                                      index,
                                      "purchaseUnit",
                                      value,
                                    )
                                  }
                                />

                              </td>

                              <td className="py-4 pr-3">

                                <NumberInput
                                  value={
                                    item.purchasePrice
                                  }
                                  onChange={(
                                    value,
                                  ) =>
                                    updateIngredient(
                                      index,
                                      "purchasePrice",
                                      value,
                                    )
                                  }
                                  placeholder="60"
                                />

                              </td>

                              <td className="py-4 pr-3">

                                <NumberInput
                                  value={
                                    item.usedQty
                                  }
                                  onChange={(
                                    value,
                                  ) =>
                                    updateIngredient(
                                      index,
                                      "usedQty",
                                      value,
                                    )
                                  }
                                  placeholder="250"
                                />

                              </td>

                              <td className="py-4 pr-3">

                                <UnitSelect
                                  value={
                                    item.usedUnit
                                  }
                                  onChange={(
                                    value,
                                  ) =>
                                    updateIngredient(
                                      index,
                                      "usedUnit",
                                      value,
                                    )
                                  }
                                />

                              </td>

                              <td className="py-4 pr-3">

                                <CostBox
                                  label={t(
                                    "costUsed",
                                  )}
                                  value={calculateIngredientCost(
                                    item,
                                  )}
                                />

                              </td>

                              <td className="py-4">

                                {ingredients.length >
                                  1 && (

                                  <button
                                    onClick={() =>
                                      removeIngredient(
                                        index,
                                      )
                                    }
                                    className="rounded-xl px-3 py-2 text-sm font-bold text-red-500 hover:bg-red-50"
                                  >
                                    {t(
                                      "removeIngredient",
                                    )}
                                  </button>

                                )}

                              </td>

                            </tr>

                          ),
                        )}

                      </tbody>

                    </table>

                  </div>

                  {/* MOBILE INGREDIENT CARDS */}

                  <div className="mt-8 space-y-4 md:hidden">

                    {ingredients.map(
                      (
                        item,
                        index,
                      ) => (

                        <div
                          key={
                            index
                          }
                          className="rounded-[24px] border border-[#eadfd6] bg-[#fbfaf8] p-4"
                        >

                          <div className="flex items-center justify-between">

                            <p className="text-sm font-black">
                              {t(
                                "ingredientNumber",
                              )}{" "}
                              {index +
                                1}
                            </p>

                            <span className="rounded-full bg-[#f7eee7] px-3 py-1 text-[10px] font-bold text-[#a95735]">
                              Costing
                            </span>

                          </div>

                          <div className="mt-5">

                            <FieldLabel>
                              {t(
                                "ingredient",
                              )}
                            </FieldLabel>

                            <select
                              value={
                                item.name
                              }
                              onChange={(
                                e,
                              ) =>
                                updateIngredient(
                                  index,
                                  "name",
                                  e
                                    .target
                                    .value,
                                )
                              }
                              className="w-full rounded-2xl border border-[#e7e0d8] bg-white px-4 py-3 text-sm outline-none focus:border-[#242321]"
                            >

                              {ingredientOptions.map(
                                (
                                  option,
                                ) => (

                                  <option
                                    key={
                                      option.value
                                    }
                                    value={
                                      option.value
                                    }
                                  >
                                    {t(
                                      option.key,
                                    )}
                                  </option>

                                ),
                              )}

                            </select>

                          </div>

                          <div className="mt-4">

                            <FieldLabel>
                              {t(
                                "purchaseQuantity",
                              )}
                            </FieldLabel>

                            <div className="grid grid-cols-[1fr_auto] gap-2">

                              <NumberInput
                                value={
                                  item.purchaseQty
                                }
                                onChange={(
                                  value,
                                ) =>
                                  updateIngredient(
                                    index,
                                    "purchaseQty",
                                    value,
                                  )
                                }
                                placeholder="1"
                              />

                              <UnitSelect
                                value={
                                  item.purchaseUnit
                                }
                                onChange={(
                                  value,
                                ) =>
                                  updateIngredient(
                                    index,
                                    "purchaseUnit",
                                    value,
                                  )
                                }
                              />

                            </div>

                          </div>

                          <div className="mt-4">

                            <FieldLabel>
                              {t(
                                "purchasePrice",
                              )}
                            </FieldLabel>

                            <NumberInput
                              value={
                                item.purchasePrice
                              }
                              onChange={(
                                value,
                              ) =>
                                updateIngredient(
                                  index,
                                  "purchasePrice",
                                  value,
                                )
                              }
                              placeholder="60"
                            />

                          </div>

                          <div className="mt-4">

                            <FieldLabel>
                              {t(
                                "usedQuantity",
                              )}
                            </FieldLabel>

                            <div className="grid grid-cols-[1fr_auto] gap-2">

                              <NumberInput
                                value={
                                  item.usedQty
                                }
                                onChange={(
                                  value,
                                ) =>
                                  updateIngredient(
                                    index,
                                    "usedQty",
                                    value,
                                  )
                                }
                                placeholder="250"
                              />

                              <UnitSelect
                                value={
                                  item.usedUnit
                                }
                                onChange={(
                                  value,
                                ) =>
                                  updateIngredient(
                                    index,
                                    "usedUnit",
                                    value,
                                  )
                                }
                              />

                            </div>

                          </div>

                          <div className="mt-4">

                            <FieldLabel>
                              {t(
                                "costUsed",
                              )}
                            </FieldLabel>

                            <div className="rounded-2xl bg-[#242321] px-4 py-3.5 text-lg font-black text-white">
                              ₹
                              {calculateIngredientCost(
                                item,
                              ).toFixed(
                                2,
                              )}
                            </div>

                          </div>

                          {ingredients.length >
                            1 && (

                            <button
                              onClick={() =>
                                removeIngredient(
                                  index,
                                )
                              }
                              className="mt-4 w-full rounded-2xl border border-red-200 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50"
                            >
                              {t(
                                "removeIngredient",
                              )}
                            </button>

                          )}

                        </div>

                      ),
                    )}

                  </div>

                  <button
                    onClick={
                      addIngredient
                    }
                    className="mt-5 w-full rounded-2xl border border-[#242321] bg-white px-5 py-3.5 text-sm font-bold text-[#242321] transition hover:bg-[#242321] hover:text-white"
                  >
                    +{" "}
                    {t(
                      "addIngredient",
                    )}
                  </button>

                  <div className="mt-6 flex flex-col gap-4 rounded-[24px] bg-[#242321] p-6 text-white sm:flex-row sm:items-center sm:justify-between">

                    <div>

                      <p className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                        {t(
                          "totalIngredientCost",
                        )}
                      </p>

                      <p className="mt-2 text-3xl font-black">
                        ₹
                        {totalIngredientCost.toFixed(
                          2,
                        )}
                      </p>

                    </div>

                    <div className="text-4xl">
                      ₹
                    </div>

                  </div>

                </div>

              </section>

            )}

            {/* =================================================
                CAKE PRICING
            ================================================= */}

            {activeTool ===
              "cake" && (

              <section className="mt-5">

                <div className="rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6 lg:p-8">

                  <div className="inline-flex items-center rounded-full bg-[#f7eee7] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#a95735]">
                    Cake Pricing
                  </div>

                  <h3 className="mt-3 text-2xl font-black">
                    {t(
                      "cakePricing",
                    )}
                  </h3>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                    {t(
                      "cakePricingDescription",
                    )}
                  </p>

                  <div className="mt-8 grid gap-5 md:grid-cols-2">

                    <div>

                      <FieldLabel>
                        {t(
                          "ingredientCost",
                        )}
                      </FieldLabel>

                      <div className="rounded-2xl border border-[#e7e0d8] bg-[#f8f5f1] px-4 py-3.5 text-sm font-bold">
                        ₹
                        {totalIngredientCost.toFixed(
                          2,
                        )}
                      </div>

                    </div>

                    <div>

                      <FieldLabel>
                        {t(
                          "packagingCost",
                        )}
                      </FieldLabel>

                      <NumberInput
                        value={
                          packagingCost
                        }
                        onChange={
                          setPackagingCost
                        }
                        placeholder="20"
                      />

                    </div>

                    <div>

                      <FieldLabel>
                        {t(
                          "electricityGas",
                        )}
                      </FieldLabel>

                      <NumberInput
                        value={
                          gasCost
                        }
                        onChange={
                          setGasCost
                        }
                        placeholder="10"
                      />

                    </div>

                    <div>

                      <FieldLabel>
                        {t(
                          "delivery",
                        )}
                      </FieldLabel>

                      <NumberInput
                        value={
                          deliveryCost
                        }
                        onChange={
                          setDeliveryCost
                        }
                        placeholder="15"
                      />

                    </div>

                    <div>

                      <FieldLabel>
                        {t(
                          "otherDirectCosts",
                        )}
                      </FieldLabel>

                      <NumberInput
                        value={
                          otherCost
                        }
                        onChange={
                          setOtherCost
                        }
                        placeholder="5"
                      />

                    </div>

                    <div>

                      <FieldLabel>
                        {t(
                          "labourCost",
                        )}
                      </FieldLabel>

                      <NumberInput
                        value={
                          labourCost
                        }
                        onChange={
                          setLabourCost
                        }
                        placeholder="30"
                      />

                    </div>

                    <div>

                      <FieldLabel>
                        {t(
                          "overheadAllocation",
                        )}
                      </FieldLabel>

                      <NumberInput
                        value={
                          overheadCost
                        }
                        onChange={
                          setOverheadCost
                        }
                        placeholder="10"
                      />

                    </div>

                    <div>

                      <FieldLabel>
                        {t(
                          "sellingPrice",
                        )}
                      </FieldLabel>

                      <NumberInput
                        value={
                          sellingPrice
                        }
                        onChange={
                          setSellingPrice
                        }
                        placeholder="150"
                      />

                    </div>

                  </div>

                  <div className="mt-8 grid gap-4 md:grid-cols-3">

                    <MiniResult
                      label={t(
                        "totalCost",
                      )}
                      value={`₹${cakeTotalCost.toFixed(
                        2,
                      )}`}
                    />

                    <MiniResult
                      label={t(
                        "estimatedProfit",
                      )}
                      value={`₹${estimatedProfit.toFixed(
                        2,
                      )}`}
                    />

                    <MiniResult
                      label={t(
                        "actualProfitMargin",
                      )}
                      value={`${actualMargin.toFixed(
                        1,
                      )}%`}
                    />

                  </div>

                </div>

              </section>

            )}

            {/* =================================================
                BATCH COSTING
            ================================================= */}

            {activeTool ===
              "batch" && (

              <section className="mt-5">

                <div className="rounded-[30px] border border-[#eadfd6] bg-white p-5 shadow-sm sm:p-6 lg:p-8">

                  <div className="inline-flex items-center rounded-full bg-[#f7eee7] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#a95735]">
                    Batch Costing
                  </div>

                  <h3 className="mt-3 text-2xl font-black">
                    {t(
                      "batchCosting",
                    )}
                  </h3>

                  <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                    {t(
                      "batchCostingDescription",
                    )}
                  </p>

                  <div className="mt-8 grid gap-5 md:grid-cols-2">

                    <div>

                      <FieldLabel>
                        {t(
                          "productName",
                        )}
                      </FieldLabel>

                      <input
                        type="text"
                        value={
                          batchProductName
                        }
                        onChange={(
                          e,
                        ) =>
                          setBatchProductName(
                            e.target.value,
                          )
                        }
                        placeholder="Chocolate Cake"
                        className="w-full rounded-2xl border border-[#e7e0d8] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#242321] focus:ring-1 focus:ring-[#242321]"
                      />

                    </div>

                    <div>

                      <FieldLabel>
                        {t(
                          "numberOfPieces",
                        )}
                      </FieldLabel>

                      <NumberInput
                        value={
                          pieces
                        }
                        onChange={
                          setPieces
                        }
                        placeholder="10"
                      />

                    </div>

                    <div>

                      <FieldLabel>
                        {t(
                          "packagingCost",
                        )}
                      </FieldLabel>

                      <NumberInput
                        value={
                          batchPackaging
                        }
                        onChange={
                          setBatchPackaging
                        }
                        placeholder="50"
                      />

                    </div>

                    <div>

                      <FieldLabel>
                        {t(
                          "otherCosts",
                        )}
                      </FieldLabel>

                      <NumberInput
                        value={
                          batchOther
                        }
                        onChange={
                          setBatchOther
                        }
                        placeholder="30"
                      />

                    </div>

                  </div>

                  <div className="mt-8 grid gap-4 md:grid-cols-3">

                    <MiniResult
                      label={t(
                        "ingredientCost",
                      )}
                      value={`₹${totalIngredientCost.toFixed(
                        2,
                      )}`}
                    />

                    <MiniResult
                      label={t(
                        "totalBatchCost",
                      )}
                      value={`₹${batchTotalCost.toFixed(
                        2,
                      )}`}
                    />

                    <MiniResult
                      label={t(
                        "costPerPiece",
                      )}
                      value={`₹${costPerPiece.toFixed(
                        2,
                      )}`}
                    />

                  </div>

                </div>

              </section>

            )}

            {/* =================================================
                BOTTOM FEATURE CARD
            ================================================= */}

            <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">

              <div className="rounded-[30px] bg-[#f7eee7] p-6 sm:p-7">

                <div className="flex items-center justify-between">

                  <div>

                    <div className="text-xs font-bold uppercase tracking-wider text-[#a95735]">
                      {t(
                        "simpleBakeryCosting",
                      )}
                    </div>

                    <div className="mt-3 text-2xl font-black">
                      Calculate before you price.
                    </div>

                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl text-[#a95735]">
                    ₹
                  </div>

                </div>

                <p className="mt-4 max-w-xl text-sm leading-6 text-gray-500">
                  {t(
                    "simpleBakeryCostingDescription",
                  )}
                </p>

              </div>

              <div className="rounded-[30px] bg-[#242321] p-6 text-white sm:p-7">

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-lg">
                  ✦
                </div>

                <div className="mt-5 text-xs font-bold uppercase tracking-wider text-white/40">
                  BakeSmart Tools
                </div>

                <h2 className="mt-3 text-2xl font-black leading-tight">
                  {t(
                    "simpleBakeryManager",
                  )}
                </h2>

                <p className="mt-3 text-sm leading-6 text-white/50">
                  {t(
                    "organiseBakery",
                  )}
                </p>

                <button
                  onClick={() =>
                    router.push(
                      "/reports",
                    )
                  }
                  className="mt-6 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#242321] transition hover:bg-[#f5f1ec]"
                >
                  {t(
                    "viewReports",
                  )}{" "}
                  →
                </button>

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
   TOOL SELECTOR
========================================================= */

function ToolSelector({
  active,
  icon,
  title,
  description,
  onClick,
}: {
  active: boolean;
  icon: string;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`group rounded-[24px] border p-5 text-left transition-all ${
        active
          ? "border-[#242321] bg-[#242321] text-white shadow-md"
          : "border-[#eee8e2] bg-[#fbfaf8] hover:-translate-y-0.5 hover:border-[#dfd3ca] hover:bg-white hover:shadow-sm"
      }`}
    >

      <div className="flex items-start justify-between gap-3">

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-2xl text-lg ${
            active
              ? "bg-white/10"
              : "bg-[#f5eee8]"
          }`}
        >
          {icon}
        </div>

        <span
          className={`text-lg ${
            active
              ? "text-white/40"
              : "text-gray-300"
          }`}
        >
          →
        </span>

      </div>

      <p className="mt-4 text-sm font-black">
        {title}
      </p>

      <p
        className={`mt-2 text-[11px] leading-5 ${
          active
            ? "text-white/50"
            : "text-gray-400"
        }`}
      >
        {description}
      </p>

    </button>
  );
}