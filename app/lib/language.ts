export type Language = "en" | "kn" | "hi";

export const translations = {
  en: {
    /* ==================== COMMON ==================== */

    dashboard: "Dashboard",
    orders: "Orders",
    products: "Products",
    customers: "Customers",
    tools: "Tools",
    expenses: "Expenses",
    reports: "Reports",

    bakeryManagement: "Bakery Management",
    selectLanguage: "Language",

    yourBakery: "Your Bakery",
    myBakery: "My Bakery",
    manageBakery: "Manage your bakery easily.",
    bakeSmartTools: "BakeSmart Tools",

    welcomeBack: "Welcome back",
    close: "Close",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",

    fillRequired: "Please fill all required fields.",

    /* ==================== DASHBOARD ==================== */

    manageBakerySimple:
      "Manage your bakery from one simple dashboard.",

    newOrder: "New Order",

    totalSales: "Total Sales",
    noSalesYet: "No sales recorded yet.",

    pendingOrders: "Pending Orders",
    ordersWaiting:
      "Orders waiting to be completed.",

    pendingPayments: "Pending Payments",
    amountToCollect: "Amount to collect.",

    basedOnRecordedData:
      "Based on recorded data.",

    quickActions: "Quick Actions",
    commonThings:
      "Quickly access common bakery tasks.",

    addNewOrder: "Add New Order",
    createCustomerOrder:
      "Create a new customer order.",

    costCalculator: "Cost Calculator",
    calculateProductCost:
      "Calculate your product cost.",

    addProduct: "Add Product",
    saveBakeryProduct:
      "Save and manage your bakery products.",

    viewReports: "View Reports",
    checkBakeryNumbers:
      "Check your bakery numbers.",

    simpleBakeryManager:
      "Simple Bakery Manager",

    organiseBakery:
      "Organise your bakery, calculate costs and manage your daily work in one place.",

    exploreTools: "Explore Tools",

    recentOrders: "Recent Orders",
    latestOrders:
      "Latest orders from your bakery.",

    viewAll: "View All",

    noOrdersYet: "No Orders Yet",
    createFirstOrder:
      "Create your first customer order to see it here.",

    /* ==================== ORDERS ==================== */

    totalOrders: "Total Orders",
    completedOrders: "Completed Orders",

    searchOrders: "Search Orders",

    searchCustomerPhoneProduct:
      "Search customer, phone or product...",

    statusFilter: "Status Filter",
    allStatuses: "All Statuses",

    createNewOrder: "Create New Order",

    addCustomerOrderDetails:
      "Add customer and order details.",

    customerName: "Customer Name",
    phoneNumber: "Phone Number",

    product: "Product",
    quantity: "Quantity",

    totalAmount: "Total Amount",
    advancePaid: "Advance Paid",

    deliveryPickupDate:
      "Delivery / Pickup Date",

    orderStatus: "Order Status",

    notes: "Notes",

    balanceToCollect:
      "Balance to Collect",

    saveOrder: "Save Order",

    noMatchingOrders:
      "No matching orders",

    tryAnotherSearch:
      "Try another search or status filter.",

    pending: "Pending",
    confirmed: "Confirmed",
    preparing: "Preparing",
    ready: "Ready",
    delivered: "Delivered",
    cancelled: "Cancelled",

    /* ==================== PRODUCTS ==================== */

    searchProducts: "Search Products",

    searchProductCategory:
      "Search product or category...",

    category: "Category",

    cake: "Cake",
    cupcake: "Cupcake",
    brownie: "Brownie",
    cookies: "Cookies",
    pastry: "Pastry",
    bread: "Bread",

    costPrice: "Cost Price",
    sellingPrice: "Selling Price",

    profitPerProduct:
      "Profit per Product",

    savedBakeryProducts:
      "Your saved bakery products.",

    noProductsYet: "No products yet",

    addFirstProduct:
      "Add your first bakery product to get started.",

    cost: "Cost",
    profit: "Profit",

    /* ==================== CUSTOMERS ==================== */

    customerSaved:
      "Customer saved successfully.",

    manageCustomers:
      "Manage your bakery customers easily.",

    addCustomer: "Add Customer",

    addCustomerDetails:
      "Enter customer details to save them for future orders.",

    email: "Email",

    saveCustomer: "Save Customer",

    totalCustomers: "Total Customers",

    savedCustomers: "Saved Customers",

    customerList: "Customer List",

    savedCustomerDetails:
      "Saved customer details.",

    searchCustomers:
      "Search customers...",

    noCustomersYet:
      "No customers yet",

    createFirstCustomer:
      "Add your first customer to get started.",

    /* ==================== TOOLS ==================== */

    bakeryCalculators:
      "Bakery Calculators",

    bakeryCalculatorsDescription:
      "Calculate ingredient cost, cake pricing and batch costing easily.",

    ingredientCalculator:
      "Ingredient Cost",

    cakePricing:
      "Cake Pricing & Profit",

    batchCosting:
      "Batch Costing",

    ingredientCalculatorDescription:
      "Calculate the cost of ingredients used.",

    cakePricingDescription:
      "Find total cost, profit and actual margin.",

    batchCostingDescription:
      "Calculate total batch cost and cost per piece.",

    ingredientCostCalculator:
      "Ingredient Cost Calculator",

    ingredientCostDescription:
      "Select an ingredient and enter purchase and used quantities.",

    ingredient: "Ingredient",

    purchaseQuantity:
      "Purchase Quantity",

    purchaseQty:
      "Purchase Qty",

    purchaseUnit:
      "Purchase Unit",

    purchasePrice:
      "Purchase Price",

    usedQuantity:
      "Used Quantity",

    usedQty:
      "Used Qty",

    usedUnit:
      "Used Unit",

    costUsed:
      "Cost Used",

    addIngredient:
      "Add Ingredient",

    removeIngredient:
      "Remove Ingredient",

    totalIngredientCost:
      "Total Ingredient Cost",

    productName:
      "Product Name",

    numberOfPieces:
      "Number of Pieces",

    packagingCost:
      "Packaging Cost",

    otherCosts:
      "Other Costs",

    electricityGas:
      "Electricity / Gas",

    delivery:
      "Delivery",

    otherDirectCosts:
      "Other Direct Costs",

    labourCost:
      "Labour Cost",

    overheadAllocation:
      "Overhead Allocation",

    totalCost:
      "Total Cost",

    estimatedProfit:
      "Estimated Profit",

    actualProfitMargin:
      "Actual Profit Margin",

    ingredientCost:
      "Ingredient Cost",

    totalBatchCost:
      "Total Batch Cost",

    costPerPiece:
      "Cost Per Piece",

    simpleBakeryCosting:
      "Simple Bakery Costing",

    simpleBakeryCostingDescription:
      "Enter your actual bakery costs and use the calculated values to understand your pricing, profit and batch cost.",

    flour: "Flour",
    sugar: "Sugar",
    butter: "Butter",
    egg: "Egg",
    milk: "Milk",
    cream: "Cream",
    cocoaPowder: "Cocoa Powder",
    maida: "Maida",
    oil: "Oil",
    bakingPowder: "Baking Powder",
    bakingSoda: "Baking Soda",
    vanillaEssence: "Vanilla Essence",
    other: "Other",

    ingredientNumber:
      "Ingredient",

    /* ==================== EXPENSES ==================== */

    manageExpenses:
      "Manage your bakery expenses",

    totalExpenses:
      "Total Expenses",

    addExpense:
      "Add Expense",

    expenseCategory:
      "Expense Category",

    selectCategory:
      "Select Category",

    ingredients:
      "Ingredients",

    packaging:
      "Packaging",

    electricity:
      "Electricity",

    equipment:
      "Equipment",

    amount:
      "Amount",

    date:
      "Date",

    optionalNotes:
      "Optional notes",

    saveExpense:
      "Save Expense",

    searchExpenses:
      "Search expenses",

    expenseList:
      "Expense List",

    noExpensesYet:
      "No expenses yet",

    addFirstExpense:
      "Add your first expense",

    expenseSaved:
      "Expense saved successfully",

    /* ==================== REPORTS ==================== */

    reportsDescription:
      "See your bakery sales, expenses, orders and profit in one place.",

    orderReport:
      "Order Report",

    orderReportDescription:
      "Track your bakery order status and performance.",

    cancelledOrders:
      "Cancelled Orders",

    averageOrderValue:
      "Average Order Value",

    averageOrderValueDescription:
      "Average sales amount generated per order.",

    totalProducts:
      "Total Products",

    totalProductsDescription:
      "Products currently saved in your bakery.",

    expenseReport:
      "Expense Report",

    expenseReportDescription:
      "View your latest bakery expenses.",

    reportsHelp:
      "Manage Your Bakery Better",

    reportsHelpDescription:
      "Use these sections to check your orders, expenses and products.",

    viewOrders:
      "View Orders",

    viewExpenses:
      "View Expenses",

    viewProducts:
      "View Products",
    /* ==================== CALENDAR ==================== */

    calendar: "Calendar",
    bakeryCalendar: "Bakery Calendar",
    goToToday: "Go to Today",
    specialDay: "Special Day",
    monthlyCalendar: "Monthly Calendar",
    selectMonth: "Select Month",
    selectYear: "Select Year",

    ordersOnDate: "Orders",
    customersOnDate: "Customers",
    salesOnDate: "Sales",
    expensesOnDate: "Expenses",

    futureOrders: "Future Orders",
    noOrdersPlanned: "No orders planned yet",
    futureOrderReminder: "Future orders planned for this date.",

    noActivityYet: "No activity yet",
    selectedDate: "Selected Date",
    activityOverview: "Activity Overview",
    bakeryHistory: "Bakery History",

    future: "Future",
    plannedOrders: "Planned Orders",
    plannedActivity: "Planned Activity",
    today: "Today",

    newOrderOnDate: "New order on this date",
    customerAddedOnDate: "Customer added on this date",
    expenseRecordedOnDate: "Expense recorded on this date",
    orderManagement: "Order Management",
    completed: "Completed",
    total: "Total",
  },

  /* ====================================================== */
  /* ======================= KANNADA ====================== */
  /* ====================================================== */

  kn: {
    /* ==================== COMMON ==================== */

    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    orders: "ಆರ್ಡರ್‌ಗಳು",
    products: "ಉತ್ಪನ್ನಗಳು",
    customers: "ಗ್ರಾಹಕರು",
    tools: "ಟೂಲ್ಸ್",
    expenses: "ವೆಚ್ಚಗಳು",
    reports: "ವರದಿಗಳು",

    bakeryManagement:
      "ಬೇಕರಿ ನಿರ್ವಹಣೆ",

    selectLanguage:
      "ಭಾಷೆ",

    yourBakery:
      "ನಿಮ್ಮ ಬೇಕರಿ",

    myBakery:
      "ನನ್ನ ಬೇಕರಿ",

    manageBakery:
      "ನಿಮ್ಮ ಬೇಕರಿಯನ್ನು ಸುಲಭವಾಗಿ ನಿರ್ವಹಿಸಿ.",

    bakeSmartTools:
      "BakeSmart Tools",

    welcomeBack:
      "ಮತ್ತೆ ಸ್ವಾಗತ",

    close:
      "ಮುಚ್ಚಿ",

    cancel:
      "ರದ್ದುಮಾಡಿ",

    edit:
      "ತಿದ್ದು",

    delete:
      "ಅಳಿಸಿ",

    fillRequired:
      "ದಯವಿಟ್ಟು ಅಗತ್ಯವಿರುವ ಎಲ್ಲಾ ಮಾಹಿತಿಯನ್ನು ನಮೂದಿಸಿ.",

    /* ==================== DASHBOARD ==================== */

    manageBakerySimple:
      "ಒಂದು ಸರಳ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಿಂದ ನಿಮ್ಮ ಬೇಕರಿಯನ್ನು ನಿರ್ವಹಿಸಿ.",

    newOrder:
      "ಹೊಸ ಆರ್ಡರ್",

    totalSales:
      "ಒಟ್ಟು ಮಾರಾಟ",

    noSalesYet:
      "ಇನ್ನೂ ಯಾವುದೇ ಮಾರಾಟ ದಾಖಲಾಗಿಲ್ಲ.",

    pendingOrders:
      "ಬಾಕಿ ಇರುವ ಆರ್ಡರ್‌ಗಳು",

    ordersWaiting:
      "ಪೂರ್ಣಗೊಳ್ಳಲು ಕಾಯುತ್ತಿರುವ ಆರ್ಡರ್‌ಗಳು.",

    pendingPayments:
      "ಬಾಕಿ ಇರುವ ಪಾವತಿಗಳು",

    amountToCollect:
      "ಪಡೆಯಬೇಕಾದ ಮೊತ್ತ.",

    basedOnRecordedData:
      "ದಾಖಲಾಗಿರುವ ಮಾಹಿತಿಯ ಆಧಾರದ ಮೇಲೆ.",

    quickActions:
      "ತ್ವರಿತ ಕಾರ್ಯಗಳು",

    commonThings:
      "ಸಾಮಾನ್ಯ ಬೇಕರಿ ಕೆಲಸಗಳನ್ನು ತ್ವರಿತವಾಗಿ ತೆರೆಯಿರಿ.",

    addNewOrder:
      "ಹೊಸ ಆರ್ಡರ್ ಸೇರಿಸಿ",

    createCustomerOrder:
      "ಹೊಸ ಗ್ರಾಹಕರ ಆರ್ಡರ್ ರಚಿಸಿ.",

    costCalculator:
      "ವೆಚ್ಚ ಕ್ಯಾಲ್ಕುಲೇಟರ್",

    calculateProductCost:
      "ನಿಮ್ಮ ಉತ್ಪನ್ನದ ವೆಚ್ಚ ಲೆಕ್ಕ ಹಾಕಿ.",

    addProduct:
      "ಉತ್ಪನ್ನ ಸೇರಿಸಿ",

    saveBakeryProduct:
      "ಬೇಕರಿ ಉತ್ಪನ್ನವನ್ನು ಉಳಿಸಿ.",

    viewReports:
      "ವರದಿಗಳನ್ನು ನೋಡಿ",

    checkBakeryNumbers:
      "ನಿಮ್ಮ ಬೇಕರಿ ಲೆಕ್ಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",

    simpleBakeryManager:
      "ಸರಳ ಬೇಕರಿ ನಿರ್ವಹಣೆ",

    organiseBakery:
      "ನಿಮ್ಮ ಬೇಕರಿಯನ್ನು ವ್ಯವಸ್ಥಿತಗೊಳಿಸಿ, ವೆಚ್ಚಗಳನ್ನು ಲೆಕ್ಕ ಹಾಕಿ ಮತ್ತು ದಿನನಿತ್ಯದ ಕೆಲಸವನ್ನು ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ ನಿರ್ವಹಿಸಿ.",

    exploreTools:
      "ಟೂಲ್ಸ್ ನೋಡಿ",

    recentOrders:
      "ಇತ್ತೀಚಿನ ಆರ್ಡರ್‌ಗಳು",

    latestOrders:
      "ನಿಮ್ಮ ಬೇಕರಿಯ ಇತ್ತೀಚಿನ ಆರ್ಡರ್‌ಗಳು.",

    viewAll:
      "ಎಲ್ಲವನ್ನೂ ನೋಡಿ",

    noOrdersYet:
      "ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್‌ಗಳಿಲ್ಲ",

    createFirstOrder:
      "ಇಲ್ಲಿ ನೋಡಲು ನಿಮ್ಮ ಮೊದಲ ಗ್ರಾಹಕರ ಆರ್ಡರ್ ರಚಿಸಿ.",

    /* ==================== ORDERS ==================== */

    totalOrders:
      "ಒಟ್ಟು ಆರ್ಡರ್‌ಗಳು",

    completedOrders:
      "ಪೂರ್ಣಗೊಂಡ ಆರ್ಡರ್‌ಗಳು",

    searchOrders:
      "ಆರ್ಡರ್ ಹುಡುಕಿ",

    searchCustomerPhoneProduct:
      "ಗ್ರಾಹಕ, ಫೋನ್ ಅಥವಾ ಉತ್ಪನ್ನ ಹುಡುಕಿ...",

    statusFilter:
      "ಸ್ಥಿತಿ ಫಿಲ್ಟರ್",

    allStatuses:
      "ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು",

    createNewOrder:
      "ಹೊಸ ಆರ್ಡರ್ ರಚಿಸಿ",

    addCustomerOrderDetails:
      "ಗ್ರಾಹಕ ಮತ್ತು ಆರ್ಡರ್ ವಿವರಗಳನ್ನು ಸೇರಿಸಿ.",

    customerName:
      "ಗ್ರಾಹಕರ ಹೆಸರು",

    phoneNumber:
      "ಫೋನ್ ಸಂಖ್ಯೆ",

    product:
      "ಉತ್ಪನ್ನ",

    quantity:
      "ಪ್ರಮಾಣ",

    totalAmount:
      "ಒಟ್ಟು ಮೊತ್ತ",

    advancePaid:
      "ಮುಂಗಡ ಪಾವತಿ",

    deliveryPickupDate:
      "ಡೆಲಿವರಿ / ಪಿಕಪ್ ದಿನಾಂಕ",

    orderStatus:
      "ಆರ್ಡರ್ ಸ್ಥಿತಿ",

    notes:
      "ಟಿಪ್ಪಣಿಗಳು",

    balanceToCollect:
      "ಪಡೆಯಬೇಕಾದ ಬಾಕಿ",

    saveOrder:
      "ಆರ್ಡರ್ ಉಳಿಸಿ",

    noMatchingOrders:
      "ಯಾವುದೇ ಹೊಂದಾಣಿಕೆಯ ಆರ್ಡರ್‌ಗಳಿಲ್ಲ",

    tryAnotherSearch:
      "ಬೇರೆ ಹುಡುಕಾಟ ಅಥವಾ ಸ್ಥಿತಿ ಫಿಲ್ಟರ್ ಪ್ರಯತ್ನಿಸಿ.",

    pending:
      "ಬಾಕಿಯಿದೆ",

    confirmed:
      "ದೃಢೀಕರಿಸಲಾಗಿದೆ",

    preparing:
      "ತಯಾರಿಸಲಾಗುತ್ತಿದೆ",

    ready:
      "ಸಿದ್ಧವಾಗಿದೆ",

    delivered:
      "ಡೆಲಿವರಿ ಮಾಡಲಾಗಿದೆ",

    cancelled:
      "ರದ್ದುಮಾಡಲಾಗಿದೆ",

    /* ==================== PRODUCTS ==================== */

    searchProducts:
      "ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಿ",

    searchProductCategory:
      "ಉತ್ಪನ್ನ ಅಥವಾ ಕ್ಯಾಟಗರಿ ಹುಡುಕಿ...",

    category:
      "ವರ್ಗ",

    cake:
      "ಕೇಕ್",

    cupcake:
      "ಕಪ್‌ಕೇಕ್",

    brownie:
      "ಬ್ರೌನಿ",

    cookies:
      "ಕುಕೀಸ್",

    pastry:
      "ಪೇಸ್ಟ್ರಿ",

    bread:
      "ಬ್ರೆಡ್",

    costPrice:
      "ವೆಚ್ಚದ ಬೆಲೆ",

    sellingPrice:
      "ಮಾರಾಟದ ಬೆಲೆ",

    profitPerProduct:
      "ಪ್ರತಿ ಉತ್ಪನ್ನದ ಲಾಭ",

    savedBakeryProducts:
      "ನಿಮ್ಮ ಉಳಿಸಿದ ಬೇಕರಿ ಉತ್ಪನ್ನಗಳು.",

    noProductsYet:
      "ಇನ್ನೂ ಯಾವುದೇ ಉತ್ಪನ್ನಗಳಿಲ್ಲ",

    addFirstProduct:
      "ಪ್ರಾರಂಭಿಸಲು ನಿಮ್ಮ ಮೊದಲ ಬೇಕರಿ ಉತ್ಪನ್ನವನ್ನು ಸೇರಿಸಿ.",

    cost:
      "ವೆಚ್ಚ",

    profit:
      "ಲಾಭ",

    /* ==================== CUSTOMERS ==================== */

    customerSaved:
      "ಗ್ರಾಹಕರ ವಿವರಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ.",

    manageCustomers:
      "ನಿಮ್ಮ ಬೇಕರಿ ಗ್ರಾಹಕರನ್ನು ಸುಲಭವಾಗಿ ನಿರ್ವಹಿಸಿ.",

    addCustomer:
      "ಗ್ರಾಹಕರನ್ನು ಸೇರಿಸಿ",

    addCustomerDetails:
      "ಭವಿಷ್ಯದ ಆರ್ಡರ್‌ಗಳಿಗಾಗಿ ಗ್ರಾಹಕರ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.",

    email:
      "ಇಮೇಲ್",

    saveCustomer:
      "ಗ್ರಾಹಕರನ್ನು ಉಳಿಸಿ",

    totalCustomers:
      "ಒಟ್ಟು ಗ್ರಾಹಕರು",

    savedCustomers:
      "ಉಳಿಸಿದ ಗ್ರಾಹಕರು",

    customerList:
      "ಗ್ರಾಹಕರ ಪಟ್ಟಿ",

    savedCustomerDetails:
      "ಉಳಿಸಿದ ಗ್ರಾಹಕರ ವಿವರಗಳು.",

    searchCustomers:
      "ಗ್ರಾಹಕರನ್ನು ಹುಡುಕಿ...",

    noCustomersYet:
      "ಇನ್ನೂ ಯಾವುದೇ ಗ್ರಾಹಕರಿಲ್ಲ",

    createFirstCustomer:
      "ಪ್ರಾರಂಭಿಸಲು ನಿಮ್ಮ ಮೊದಲ ಗ್ರಾಹಕರನ್ನು ಸೇರಿಸಿ.",

    /* ==================== TOOLS ==================== */

    bakeryCalculators:
      "ಬೇಕರಿ ಕ್ಯಾಲ್ಕುಲೇಟರ್‌ಗಳು",

    bakeryCalculatorsDescription:
      "ಇಂಗ್ರಿಡಿಯೆಂಟ್ ವೆಚ್ಚ, ಕೇಕ್ ಬೆಲೆ ಮತ್ತು ಬ್ಯಾಚ್ ವೆಚ್ಚವನ್ನು ಸುಲಭವಾಗಿ ಲೆಕ್ಕ ಹಾಕಿ.",

    ingredientCalculator:
      "ಇಂಗ್ರಿಡಿಯೆಂಟ್ ವೆಚ್ಚ",

    cakePricing:
      "ಕೇಕ್ ಬೆಲೆ ಮತ್ತು ಲಾಭ",

    batchCosting:
      "ಬ್ಯಾಚ್ ವೆಚ್ಚ",

    ingredientCalculatorDescription:
      "ಬಳಸಿದ ಇಂಗ್ರಿಡಿಯೆಂಟ್‌ಗಳ ವೆಚ್ಚವನ್ನು ಲೆಕ್ಕ ಹಾಕಿ.",

    cakePricingDescription:
      "ಒಟ್ಟು ವೆಚ್ಚ, ಲಾಭ ಮತ್ತು ನಿಜವಾದ ಲಾಭದ ಪ್ರಮಾಣವನ್ನು ತಿಳಿಯಿರಿ.",

    batchCostingDescription:
      "ಒಟ್ಟು ಬ್ಯಾಚ್ ವೆಚ್ಚ ಮತ್ತು ಪ್ರತಿ ಪೀಸ್ ವೆಚ್ಚವನ್ನು ಲೆಕ್ಕ ಹಾಕಿ.",

    ingredientCostCalculator:
      "ಇಂಗ್ರಿಡಿಯೆಂಟ್ ವೆಚ್ಚ ಕ್ಯಾಲ್ಕುಲೇಟರ್",

    ingredientCostDescription:
      "ಇಂಗ್ರಿಡಿಯೆಂಟ್ ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ಖರೀದಿ ಹಾಗೂ ಬಳಸಿದ ಪ್ರಮಾಣವನ್ನು ನಮೂದಿಸಿ.",

    ingredient:
      "ಇಂಗ್ರಿಡಿಯೆಂಟ್",

    purchaseQuantity:
      "ಖರೀದಿ ಪ್ರಮಾಣ",

    purchaseQty:
      "ಖರೀದಿ ಪ್ರಮಾಣ",

    purchaseUnit:
      "ಖರೀದಿ ಯೂನಿಟ್",

    purchasePrice:
      "ಖರೀದಿ ಬೆಲೆ",

    usedQuantity:
      "ಬಳಸಿದ ಪ್ರಮಾಣ",

    usedQty:
      "ಬಳಸಿದ ಪ್ರಮಾಣ",

    usedUnit:
      "ಬಳಸಿದ ಯೂನಿಟ್",

    costUsed:
      "ಬಳಸಿದ ವೆಚ್ಚ",

    addIngredient:
      "ಇಂಗ್ರಿಡಿಯೆಂಟ್ ಸೇರಿಸಿ",

    removeIngredient:
      "ಇಂಗ್ರಿಡಿಯೆಂಟ್ ತೆಗೆದುಹಾಕಿ",

    totalIngredientCost:
      "ಒಟ್ಟು ಇಂಗ್ರಿಡಿಯೆಂಟ್ ವೆಚ್ಚ",

    productName:
      "ಉತ್ಪನ್ನದ ಹೆಸರು",

    numberOfPieces:
      "ಪೀಸ್‌ಗಳ ಸಂಖ್ಯೆ",

    packagingCost:
      "ಪ್ಯಾಕೇಜಿಂಗ್ ವೆಚ್ಚ",

    otherCosts:
      "ಇತರೆ ವೆಚ್ಚಗಳು",

    electricityGas:
      "ವಿದ್ಯುತ್ / ಗ್ಯಾಸ್",

    delivery:
      "ಡೆಲಿವರಿ",

    otherDirectCosts:
      "ಇತರೆ ನೇರ ವೆಚ್ಚಗಳು",

    labourCost:
      "ಕಾರ್ಮಿಕ ವೆಚ್ಚ",

    overheadAllocation:
      "ಓವರ್‌ಹೆಡ್ ವೆಚ್ಚ",

    totalCost:
      "ಒಟ್ಟು ವೆಚ್ಚ",

    estimatedProfit:
      "ಅಂದಾಜು ಲಾಭ",

    actualProfitMargin:
      "ನಿಜವಾದ ಲಾಭದ ಪ್ರಮಾಣ",

    ingredientCost:
      "ಇಂಗ್ರಿಡಿಯೆಂಟ್ ವೆಚ್ಚ",

    totalBatchCost:
      "ಒಟ್ಟು ಬ್ಯಾಚ್ ವೆಚ್ಚ",

    costPerPiece:
      "ಪ್ರತಿ ಪೀಸ್ ವೆಚ್ಚ",

    simpleBakeryCosting:
      "ಸರಳ ಬೇಕರಿ ವೆಚ್ಚ ಲೆಕ್ಕ",

    simpleBakeryCostingDescription:
      "ನಿಮ್ಮ ನಿಜವಾದ ಬೇಕರಿ ವೆಚ್ಚಗಳನ್ನು ನಮೂದಿಸಿ ಮತ್ತು ಬೆಲೆ, ಲಾಭ ಹಾಗೂ ಬ್ಯಾಚ್ ವೆಚ್ಚವನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.",

    flour:
      "ಹಿಟ್ಟು",

    sugar:
      "ಸಕ್ಕರೆ",

    butter:
      "ಬೆಣ್ಣೆ",

    egg:
      "ಮೊಟ್ಟೆ",

    milk:
      "ಹಾಲು",

    cream:
      "ಕ್ರೀಮ್",

    cocoaPowder:
      "ಕೋಕೋ ಪೌಡರ್",

    maida:
      "ಮೈದಾ",

    oil:
      "ಎಣ್ಣೆ",

    bakingPowder:
      "ಬೇಕಿಂಗ್ ಪೌಡರ್",

    bakingSoda:
      "ಬೇಕಿಂಗ್ ಸೋಡಾ",

    vanillaEssence:
      "ವೆನಿಲ್ಲಾ ಎಸೆನ್ಸ್",

    other:
      "ಇತರೆ",

    ingredientNumber:
      "ಇಂಗ್ರಿಡಿಯೆಂಟ್",

    /* ==================== EXPENSES ==================== */

    manageExpenses:
      "ನಿಮ್ಮ ಬೇಕರಿ ಖರ್ಚುಗಳನ್ನು ನಿರ್ವಹಿಸಿ",

    totalExpenses:
      "ಒಟ್ಟು ಖರ್ಚುಗಳು",

    addExpense:
      "ಖರ್ಚು ಸೇರಿಸಿ",

    expenseCategory:
      "ಖರ್ಚಿನ ವರ್ಗ",

    selectCategory:
      "ವರ್ಗ ಆಯ್ಕೆಮಾಡಿ",

    ingredients:
      "ಇಂಗ್ರಿಡಿಯೆಂಟ್ಸ್",

    packaging:
      "ಪ್ಯಾಕೇಜಿಂಗ್",

    electricity:
      "ವಿದ್ಯುತ್",

    equipment:
      "ಉಪಕರಣಗಳು",

    amount:
      "ಮೊತ್ತ",

    date:
      "ದಿನಾಂಕ",

    optionalNotes:
      "ಐಚ್ಛಿಕ ಟಿಪ್ಪಣಿಗಳು",

    saveExpense:
      "ಖರ್ಚು ಉಳಿಸಿ",

    searchExpenses:
      "ಖರ್ಚುಗಳನ್ನು ಹುಡುಕಿ",

    expenseList:
      "ಖರ್ಚಿನ ಪಟ್ಟಿ",

    noExpensesYet:
      "ಇನ್ನೂ ಯಾವುದೇ ಖರ್ಚುಗಳಿಲ್ಲ",

    addFirstExpense:
      "ನಿಮ್ಮ ಮೊದಲ ಖರ್ಚನ್ನು ಸೇರಿಸಿ",

    expenseSaved:
      "ಖರ್ಚು ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ",

    /* ==================== REPORTS ==================== */

    reportsDescription:
      "ನಿಮ್ಮ ಬೇಕರಿಯ ಮಾರಾಟ, ಖರ್ಚು, ಆರ್ಡರ್‌ಗಳು ಮತ್ತು ಲಾಭವನ್ನು ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ ನೋಡಿ.",

    orderReport:
      "ಆರ್ಡರ್ ವರದಿ",

    orderReportDescription:
      "ನಿಮ್ಮ ಬೇಕರಿಯ ಆರ್ಡರ್ ಸ್ಥಿತಿ ಮತ್ತು ಕಾರ್ಯಕ್ಷಮತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.",

    cancelledOrders:
      "ರದ್ದಾದ ಆರ್ಡರ್‌ಗಳು",

    averageOrderValue:
      "ಸರಾಸರಿ ಆರ್ಡರ್ ಮೌಲ್ಯ",

    averageOrderValueDescription:
      "ಪ್ರತಿ ಆರ್ಡರ್‌ನಿಂದ ಬಂದ ಸರಾಸರಿ ಮಾರಾಟ ಮೊತ್ತ.",

    totalProducts:
      "ಒಟ್ಟು ಉತ್ಪನ್ನಗಳು",

    totalProductsDescription:
      "ನಿಮ್ಮ ಬೇಕರಿಯಲ್ಲಿ ಪ್ರಸ್ತುತ ಉಳಿಸಿರುವ ಉತ್ಪನ್ನಗಳು.",

    expenseReport:
      "ಖರ್ಚಿನ ವರದಿ",

    expenseReportDescription:
      "ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಬೇಕರಿ ಖರ್ಚುಗಳನ್ನು ನೋಡಿ.",

    reportsHelp:
      "ನಿಮ್ಮ ಬೇಕರಿಯನ್ನು ಉತ್ತಮವಾಗಿ ನಿರ್ವಹಿಸಿ",

    reportsHelpDescription:
      "ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳು, ಖರ್ಚುಗಳು ಮತ್ತು ಉತ್ಪನ್ನಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಈ ವಿಭಾಗಗಳನ್ನು ಬಳಸಿ.",

    viewOrders:
      "ಆರ್ಡರ್‌ಗಳನ್ನು ನೋಡಿ",

    viewExpenses:
      "ಖರ್ಚುಗಳನ್ನು ನೋಡಿ",

    viewProducts:
      "ಉತ್ಪನ್ನಗಳನ್ನು ನೋಡಿ",
    /* ==================== CALENDAR ==================== */

    calendar: "ಕ್ಯಾಲೆಂಡರ್",
    bakeryCalendar: "ಬೇಕರಿ ಕ್ಯಾಲೆಂಡರ್",
    goToToday: "ಇಂದಿಗೆ ಹೋಗಿ",
    specialDay: "ವಿಶೇಷ ದಿನ",
    monthlyCalendar: "ಮಾಸಿಕ ಕ್ಯಾಲೆಂಡರ್",
    selectMonth: "ತಿಂಗಳು ಆಯ್ಕೆಮಾಡಿ",
    selectYear: "ವರ್ಷ ಆಯ್ಕೆಮಾಡಿ",

    ordersOnDate: "ಆರ್ಡರ್‌ಗಳು",
    customersOnDate: "ಗ್ರಾಹಕರು",
    salesOnDate: "ಮಾರಾಟ",
    expensesOnDate: "ವೆಚ್ಚಗಳು",

    futureOrders: "ಮುಂದಿನ ಆರ್ಡರ್‌ಗಳು",
    noOrdersPlanned: "ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್ ಯೋಜಿಸಲಾಗಿಲ್ಲ",
    futureOrderReminder: "ಈ ದಿನಾಂಕಕ್ಕೆ ಮುಂದಿನ ಆರ್ಡರ್‌ಗಳು ಯೋಜಿಸಲಾಗಿದೆ.",

    noActivityYet: "ಇನ್ನೂ ಯಾವುದೇ ಚಟುವಟಿಕೆ ಇಲ್ಲ",
    selectedDate: "ಆಯ್ಕೆ ಮಾಡಿದ ದಿನಾಂಕ",
    activityOverview: "ಚಟುವಟಿಕೆ ವಿವರ",
    bakeryHistory: "ಬೇಕರಿ ಇತಿಹಾಸ",

    future: "ಮುಂದಿನ",
    plannedOrders: "ಯೋಜಿಸಿದ ಆರ್ಡರ್‌ಗಳು",
    plannedActivity: "ಯೋಜಿಸಿದ ಚಟುವಟಿಕೆ",
    today: "ಇಂದು",

    newOrderOnDate: "ಈ ದಿನಾಂಕದ ಹೊಸ ಆರ್ಡರ್",
    customerAddedOnDate: "ಈ ದಿನಾಂಕದಲ್ಲಿ ಗ್ರಾಹಕರನ್ನು ಸೇರಿಸಲಾಗಿದೆ",
    expenseRecordedOnDate: "ಈ ದಿನಾಂಕದಲ್ಲಿ ವೆಚ್ಚ ದಾಖಲಾಗಿದೆ",
    orderManagement: "ಆರ್ಡರ್ ನಿರ್ವಹಣೆ",
    completed: "ಪೂರ್ಣಗೊಂಡಿದೆ",
    total: "ಒಟ್ಟು",
  },

  /* ====================================================== */
  /* ======================== HINDI ======================= */
  /* ====================================================== */

  hi: {
    /* ==================== COMMON ==================== */

    dashboard:
      "डैशबोर्ड",

    orders:
      "ऑर्डर",

    products:
      "प्रोडक्ट्स",

    customers:
      "ग्राहक",

    tools:
      "टूल्स",

    expenses:
      "खर्च",

    reports:
      "रिपोर्ट्स",

    bakeryManagement:
      "बेकरी मैनेजमेंट",

    selectLanguage:
      "भाषा",

    yourBakery:
      "आपकी बेकरी",

    myBakery:
      "मेरी बेकरी",

    manageBakery:
      "अपनी बेकरी को आसानी से मैनेज करें।",

    bakeSmartTools:
      "BakeSmart Tools",

    welcomeBack:
      "वापसी पर स्वागत है",

    close:
      "बंद करें",

    cancel:
      "रद्द करें",

    edit:
      "एडिट",

    delete:
      "डिलीट",

    fillRequired:
      "कृपया सभी जरूरी जानकारी भरें।",

    /* ==================== DASHBOARD ==================== */

    manageBakerySimple:
      "एक सरल डैशबोर्ड से अपनी बेकरी मैनेज करें।",

    newOrder:
      "नया ऑर्डर",

    totalSales:
      "कुल बिक्री",

    noSalesYet:
      "अभी तक कोई बिक्री दर्ज नहीं हुई है।",

    pendingOrders:
      "पेंडिंग ऑर्डर",

    ordersWaiting:
      "पूरे होने का इंतज़ार कर रहे ऑर्डर।",

    pendingPayments:
      "पेंडिंग पेमेंट",

    amountToCollect:
      "वसूल की जाने वाली राशि।",

    basedOnRecordedData:
      "दर्ज की गई जानकारी के आधार पर।",

    quickActions:
      "क्विक एक्शन्स",

    commonThings:
      "आम बेकरी कामों को जल्दी से खोलें।",

    addNewOrder:
      "नया ऑर्डर जोड़ें",

    createCustomerOrder:
      "नया ग्राहक ऑर्डर बनाएं।",

    costCalculator:
      "कॉस्ट कैलकुलेटर",

    calculateProductCost:
      "अपने प्रोडक्ट की लागत निकालें।",

    addProduct:
      "प्रोडक्ट जोड़ें",

    saveBakeryProduct:
      "बेकरी प्रोडक्ट सेव करें।",

    viewReports:
      "रिपोर्ट्स देखें",

    checkBakeryNumbers:
      "अपनी बेकरी के आंकड़े देखें।",

    simpleBakeryManager:
      "सरल बेकरी मैनेजर",

    organiseBakery:
      "अपनी बेकरी को व्यवस्थित करें, लागत निकालें और रोज़ का काम एक ही जगह मैनेज करें।",

    exploreTools:
      "टूल्स देखें",

    recentOrders:
      "हाल के ऑर्डर",

    latestOrders:
      "आपकी बेकरी के हाल के ऑर्डर।",

    viewAll:
      "सभी देखें",

    noOrdersYet:
      "अभी कोई ऑर्डर नहीं है",

    createFirstOrder:
      "यहां देखने के लिए अपना पहला ग्राहक ऑर्डर बनाएं।",

    /* ==================== ORDERS ==================== */

    totalOrders:
      "कुल ऑर्डर",

    completedOrders:
      "पूरे हुए ऑर्डर",

    searchOrders:
      "ऑर्डर खोजें",

    searchCustomerPhoneProduct:
      "ग्राहक, फोन या प्रोडक्ट खोजें...",

    statusFilter:
      "स्टेटस फ़िल्टर",

    allStatuses:
      "सभी स्टेटस",

    createNewOrder:
      "नया ऑर्डर बनाएं",

    addCustomerOrderDetails:
      "ग्राहक और ऑर्डर की जानकारी जोड़ें।",

    customerName:
      "ग्राहक का नाम",

    phoneNumber:
      "फोन नंबर",

    product:
      "प्रोडक्ट",

    quantity:
      "मात्रा",

    totalAmount:
      "कुल राशि",

    advancePaid:
      "एडवांस भुगतान",

    deliveryPickupDate:
      "डिलीवरी / पिकअप तारीख",

    orderStatus:
      "ऑर्डर स्टेटस",

    notes:
      "नोट्स",

    balanceToCollect:
      "बाकी प्राप्त राशि",

    saveOrder:
      "ऑर्डर सेव करें",

    noMatchingOrders:
      "कोई ऑर्डर नहीं मिला",

    tryAnotherSearch:
      "कोई दूसरा सर्च या स्टेटस फ़िल्टर आज़माएं।",

    pending:
      "पेंडिंग",

    confirmed:
      "कन्फर्म",

    preparing:
      "तैयार किया जा रहा है",

    ready:
      "तैयार",

    delivered:
      "डिलीवर हो गया",

    cancelled:
      "रद्द",

    /* ==================== PRODUCTS ==================== */

    searchProducts:
      "प्रोडक्ट खोजें",

    searchProductCategory:
      "प्रोडक्ट या कैटेगरी खोजें...",

    category:
      "कैटेगरी",

    cake:
      "केक",

    cupcake:
      "कपकेक",

    brownie:
      "ब्राउनी",

    cookies:
      "कुकीज़",

    pastry:
      "पेस्ट्री",

    bread:
      "ब्रेड",

    costPrice:
      "लागत कीमत",

    sellingPrice:
      "बिक्री कीमत",

    profitPerProduct:
      "प्रति प्रोडक्ट लाभ",

    savedBakeryProducts:
      "आपके सेव किए गए बेकरी प्रोडक्ट।",

    noProductsYet:
      "अभी कोई प्रोडक्ट नहीं है",

    addFirstProduct:
      "शुरू करने के लिए अपना पहला बेकरी प्रोडक्ट जोड़ें।",

    cost:
      "लागत",

    profit:
      "लाभ",

    /* ==================== CUSTOMERS ==================== */

    customerSaved:
      "ग्राहक सफलतापूर्वक सेव हो गया।",

    manageCustomers:
      "अपने बेकरी ग्राहकों को आसानी से मैनेज करें।",

    addCustomer:
      "ग्राहक जोड़ें",

    addCustomerDetails:
      "भविष्य के ऑर्डर के लिए ग्राहक की जानकारी दर्ज करें।",

    email:
      "ईमेल",

    saveCustomer:
      "ग्राहक सेव करें",

    totalCustomers:
      "कुल ग्राहक",

    savedCustomers:
      "सेव किए गए ग्राहक",

    customerList:
      "ग्राहक सूची",

    savedCustomerDetails:
      "सेव किए गए ग्राहक विवरण।",

    searchCustomers:
      "ग्राहक खोजें...",

    noCustomersYet:
      "अभी कोई ग्राहक नहीं है",

    createFirstCustomer:
      "शुरू करने के लिए अपना पहला ग्राहक जोड़ें।",

    /* ==================== TOOLS ==================== */

    bakeryCalculators:
      "बेकरी कैलकुलेटर",

    bakeryCalculatorsDescription:
      "इंग्रीडिएंट लागत, केक कीमत और बैच लागत आसानी से निकालें।",

    ingredientCalculator:
      "इंग्रीडिएंट लागत",

    cakePricing:
      "केक कीमत और लाभ",

    batchCosting:
      "बैच लागत",

    ingredientCalculatorDescription:
      "इस्तेमाल किए गए इंग्रीडिएंट की लागत निकालें।",

    cakePricingDescription:
      "कुल लागत, लाभ और वास्तविक लाभ प्रतिशत देखें।",

    batchCostingDescription:
      "कुल बैच लागत और प्रति पीस लागत निकालें।",

    ingredientCostCalculator:
      "इंग्रीडिएंट लागत कैलकुलेटर",

    ingredientCostDescription:
      "इंग्रीडिएंट चुनें और खरीदी तथा इस्तेमाल की मात्रा दर्ज करें।",

    ingredient:
      "इंग्रीडिएंट",

    purchaseQuantity:
      "खरीदी मात्रा",

    purchaseQty:
      "खरीदी मात्रा",

    purchaseUnit:
      "खरीदी यूनिट",

    purchasePrice:
      "खरीदी कीमत",

    usedQuantity:
      "इस्तेमाल की मात्रा",

    usedQty:
      "इस्तेमाल की मात्रा",

    usedUnit:
      "इस्तेमाल की यूनिट",

    costUsed:
      "इस्तेमाल की लागत",

    addIngredient:
      "इंग्रीडिएंट जोड़ें",

    removeIngredient:
      "इंग्रीडिएंट हटाएं",

    totalIngredientCost:
      "कुल इंग्रीडिएंट लागत",

    productName:
      "प्रोडक्ट का नाम",

    numberOfPieces:
      "पीस की संख्या",

    packagingCost:
      "पैकेजिंग लागत",

    otherCosts:
      "अन्य लागत",

    electricityGas:
      "बिजली / गैस",

    delivery:
      "डिलीवरी",

    otherDirectCosts:
      "अन्य प्रत्यक्ष लागत",

    labourCost:
      "लेबर लागत",

    overheadAllocation:
      "ओवरहेड लागत",

    totalCost:
      "कुल लागत",

    estimatedProfit:
      "अनुमानित लाभ",

    actualProfitMargin:
      "वास्तविक लाभ प्रतिशत",

    ingredientCost:
      "इंग्रीडिएंट लागत",

    totalBatchCost:
      "कुल बैच लागत",

    costPerPiece:
      "प्रति पीस लागत",

    simpleBakeryCosting:
      "सरल बेकरी लागत गणना",

    simpleBakeryCostingDescription:
      "अपनी वास्तविक बेकरी लागत दर्ज करें और कीमत, लाभ तथा बैच लागत समझें।",

    flour:
      "आटा",

    sugar:
      "चीनी",

    butter:
      "मक्खन",

    egg:
      "अंडा",

    milk:
      "दूध",

    cream:
      "क्रीम",

    cocoaPowder:
      "कोको पाउडर",

    maida:
      "मैदा",

    oil:
      "तेल",

    bakingPowder:
      "बेकिंग पाउडर",

    bakingSoda:
      "बेकिंग सोडा",

    vanillaEssence:
      "वैनिला एसेंस",

    other:
      "अन्य",

    ingredientNumber:
      "इंग्रीडिएंट",

    /* ==================== EXPENSES ==================== */

    manageExpenses:
      "अपने बेकरी खर्चों को मैनेज करें",

    totalExpenses:
      "कुल खर्च",

    addExpense:
      "खर्च जोड़ें",

    expenseCategory:
      "खर्च की श्रेणी",

    selectCategory:
      "श्रेणी चुनें",

    ingredients:
      "इंग्रीडिएंट्स",

    packaging:
      "पैकेजिंग",

    electricity:
      "बिजली",

    equipment:
      "उपकरण",

    amount:
      "राशि",

    date:
      "तारीख",

    optionalNotes:
      "वैकल्पिक नोट्स",

    saveExpense:
      "खर्च सेव करें",

    searchExpenses:
      "खर्च खोजें",

    expenseList:
      "खर्च की सूची",

    noExpensesYet:
      "अभी कोई खर्च नहीं है",

    addFirstExpense:
      "अपना पहला खर्च जोड़ें",

    expenseSaved:
      "खर्च सफलतापूर्वक सेव हो गया",

    /* ==================== REPORTS ==================== */

    reportsDescription:
      "अपनी बेकरी की बिक्री, खर्च, ऑर्डर और लाभ एक ही जगह देखें।",

    orderReport:
      "ऑर्डर रिपोर्ट",

    orderReportDescription:
      "अपने बेकरी ऑर्डर की स्थिति और प्रदर्शन देखें।",

    cancelledOrders:
      "रद्द किए गए ऑर्डर",

    averageOrderValue:
      "औसत ऑर्डर मूल्य",

    averageOrderValueDescription:
      "प्रति ऑर्डर होने वाली औसत बिक्री राशि।",

    totalProducts:
      "कुल प्रोडक्ट्स",

    totalProductsDescription:
      "आपकी बेकरी में सेव किए गए प्रोडक्ट्स।",

    expenseReport:
      "खर्च रिपोर्ट",

    expenseReportDescription:
      "अपने हाल के बेकरी खर्च देखें।",

    reportsHelp:
      "अपनी बेकरी को बेहतर तरीके से मैनेज करें",

    reportsHelpDescription:
      "अपने ऑर्डर, खर्च और प्रोडक्ट्स देखने के लिए इन सेक्शन का उपयोग करें।",

    viewOrders:
      "ऑर्डर देखें",

    viewExpenses:
      "खर्च देखें",

    viewProducts:
      "प्रोडक्ट्स देखें",
    /* ==================== CALENDAR ==================== */

    calendar: "कैलेंडर",
    bakeryCalendar: "बेकरी कैलेंडर",
    goToToday: "आज जाएं",
    specialDay: "विशेष दिन",
    monthlyCalendar: "मासिक कैलेंडर",
    selectMonth: "महीना चुनें",
    selectYear: "वर्ष चुनें",

    ordersOnDate: "ऑर्डर",
    customersOnDate: "ग्राहक",
    salesOnDate: "बिक्री",
    expensesOnDate: "खर्च",

    futureOrders: "भविष्य के ऑर्डर",
    noOrdersPlanned: "अभी कोई ऑर्डर प्लान नहीं है",
    futureOrderReminder: "इस तारीख के लिए भविष्य के ऑर्डर प्लान किए गए हैं।",

    noActivityYet: "अभी कोई गतिविधि नहीं है",
    selectedDate: "चुनी गई तारीख",
    activityOverview: "गतिविधि विवरण",
    bakeryHistory: "बेकरी इतिहास",

    future: "भविष्य",
    plannedOrders: "प्लान किए गए ऑर्डर",
    plannedActivity: "प्लान की गई गतिविधि",
    today: "आज",

    newOrderOnDate: "इस तारीख का नया ऑर्डर",
    customerAddedOnDate: "इस तारीख को ग्राहक जोड़ा गया",
    expenseRecordedOnDate: "इस तारीख को खर्च दर्ज किया गया",
    orderManagement: "ऑर्डर मैनेजमेंट",
    completed: "पूरा हुआ",
    total: "कुल",
  },
} as const;
