import { InventoryItem, Order, Transaction, User, UserRole, DashboardMetrics, AppSettings } from '../types';

// Initial Mock Data
const INITIAL_ITEMS: InventoryItem[] = [
  { id: '1', itemCode: 'ITM-001', name: 'Wireless Mouse', category: 'Electronics', unit: 'pcs', stockQuantity: 150, minStockLevel: 50, reorderLevel: 20, purchasePrice: 15, sellingPrice: 35, annualDemand: 1200, orderingCost: 50, holdingCost: 2 },
  { id: '2', itemCode: 'ITM-002', name: 'Mechanical Keyboard', category: 'Electronics', unit: 'pcs', stockQuantity: 12, minStockLevel: 20, reorderLevel: 10, purchasePrice: 45, sellingPrice: 90, annualDemand: 300, orderingCost: 50, holdingCost: 5 },
  { id: '3', itemCode: 'ITM-003', name: 'Office Chair', category: 'Furniture', unit: 'pcs', stockQuantity: 5, minStockLevel: 10, reorderLevel: 3, purchasePrice: 120, sellingPrice: 250, annualDemand: 100, orderingCost: 100, holdingCost: 20 },
  { id: '4', itemCode: 'ITM-004', name: 'Monitor 27"', category: 'Electronics', unit: 'pcs', stockQuantity: 45, minStockLevel: 15, reorderLevel: 5, purchasePrice: 200, sellingPrice: 320, annualDemand: 400, orderingCost: 60, holdingCost: 15 },
  { id: '5', itemCode: 'ITM-005', name: 'Coffee Beans (1kg)', category: 'Grocery', unit: 'kg', stockQuantity: 200, minStockLevel: 50, reorderLevel: 25, purchasePrice: 10, sellingPrice: 22, annualDemand: 2000, orderingCost: 30, holdingCost: 1 },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: 'T1', type: 'IN', date: new Date().toISOString(), itemId: '1', itemName: 'Wireless Mouse', quantity: 50, price: 15, taxRate: 10, taxAmount: 75, totalAmount: 825, partnerName: 'TechSupply Co', reference: 'INV-998' },
  { id: 'T2', type: 'OUT', date: new Date().toISOString(), itemId: '1', itemName: 'Wireless Mouse', quantity: 5, price: 35, taxRate: 10, taxAmount: 17.5, totalAmount: 192.5, partnerName: 'John Doe', reference: 'ORD-101' },
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'O1',
    orderNumber: 'ORD-1001',
    customerName: 'Acme Corp',
    date: new Date().toISOString(),
    status: 'COMPLETED',
    items: [{ itemId: '1', itemName: 'Wireless Mouse', quantity: 10, price: 35, total: 350 }],
    subtotal: 350,
    tax: 35,
    discount: 0,
    totalAmount: 385
  }
];

const INITIAL_USERS: User[] = [
    { id: 'u1', name: 'Admin User', email: 'admin@nexus.com', role: UserRole.ADMIN, status: 'ACTIVE', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin' },
    { id: 'u2', name: 'Jane Staff', email: 'jane@nexus.com', role: UserRole.STAFF, status: 'ACTIVE', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane' },
    { id: 'u3', name: 'Bob Viewer', email: 'bob@nexus.com', role: UserRole.VIEWER, status: 'INACTIVE', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob' },
];

const INITIAL_SETTINGS: AppSettings = {
    businessName: 'Nexus Inventory Systems',
    contactEmail: 'support@nexus.com',
    phoneNumber: '+1 (555) 123-4567',
    taxRate: 10,
    currency: 'USD',
    address: '123 Innovation Dr, Tech City',
    enableLowStockAlerts: true,
    enableDailyReports: false,
    subscriptionPlan: 'Free Trial',
    subscriptionStatus: 'TRIAL',
    nextBillingDate: new Date(new Date().setDate(new Date().getDate() + 14)).toISOString() // 14 days from now
};

// Helper to simulate localStorage persistence
const load = <T,>(key: string, initial: T): T => {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : initial;
};

const save = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const DataService = {
  // Inventory Methods
  getItems: (): InventoryItem[] => load('inventory_items', INITIAL_ITEMS),
  
  saveItem: (item: InventoryItem) => {
    const items = load('inventory_items', INITIAL_ITEMS);
    const existingIndex = items.findIndex(i => i.id === item.id);
    if (existingIndex >= 0) {
      items[existingIndex] = item;
    } else {
      items.push({ ...item, id: Math.random().toString(36).substr(2, 9) });
    }
    save('inventory_items', items);
  },

  deleteItem: (id: string) => {
    const items = load('inventory_items', INITIAL_ITEMS).filter(i => i.id !== id);
    save('inventory_items', items);
  },

  // Stock Operations
  adjustStock: (transaction: Omit<Transaction, 'id' | 'totalAmount'> & { totalAmount?: number }) => {
    const items = load('inventory_items', INITIAL_ITEMS);
    const itemIndex = items.findIndex(i => i.id === transaction.itemId);
    
    if (itemIndex >= 0) {
      const item = items[itemIndex];
      if (transaction.type === 'OUT' && item.stockQuantity < transaction.quantity) {
        throw new Error(`Insufficient Stock for ${item.name}. Available: ${item.stockQuantity}`);
      }

      // Update Stock
      item.stockQuantity = transaction.type === 'IN' 
        ? item.stockQuantity + transaction.quantity 
        : item.stockQuantity - transaction.quantity;
      
      items[itemIndex] = item;
      save('inventory_items', items);

      // Record Transaction
      const transactions = load('transactions', INITIAL_TRANSACTIONS);
      
      // If totalAmount isn't provided, calculate it (legacy support or simple math)
      // Logic: (Qty * Price) + Tax
      let finalTotal = transaction.totalAmount;
      if (!finalTotal) {
        const base = transaction.quantity * transaction.price;
        const tax = transaction.taxAmount || 0;
        finalTotal = base + tax;
      }

      const newTx: Transaction = {
        ...transaction,
        totalAmount: finalTotal,
        id: Math.random().toString(36).substr(2, 9),
      };
      transactions.unshift(newTx);
      save('transactions', transactions);
    }
  },

  getTransactions: (): Transaction[] => load('transactions', INITIAL_TRANSACTIONS),

  // Orders
  getOrders: (): Order[] => load('orders', INITIAL_ORDERS),
  
  createOrder: (order: Omit<Order, 'id'>) => {
    const orders = load('orders', INITIAL_ORDERS);
    const newOrder = { ...order, id: Math.random().toString(36).substr(2, 9) };
    
    // Auto deduct stock if completed immediately
    if (order.status === 'COMPLETED') {
        const settings = DataService.getSettings();
        const globalTaxRate = settings.taxRate;

        order.items.forEach(orderItem => {
           // Distribute global tax roughly per item for transaction record
           const itemBaseTotal = orderItem.quantity * orderItem.price;
           const itemTaxAmount = itemBaseTotal * (globalTaxRate / 100);
           
           DataService.adjustStock({
               type: 'OUT',
               itemId: orderItem.itemId,
               itemName: orderItem.itemName,
               quantity: orderItem.quantity,
               price: orderItem.price,
               taxRate: globalTaxRate,
               taxAmount: itemTaxAmount,
               totalAmount: itemBaseTotal + itemTaxAmount,
               date: new Date().toISOString(),
               partnerName: order.customerName,
               reference: order.orderNumber
           });
        });
    }
    
    orders.unshift(newOrder);
    save('orders', orders);
  },

  updateOrder: (updatedOrder: Order) => {
    const orders = load('orders', INITIAL_ORDERS);
    const index = orders.findIndex(o => o.id === updatedOrder.id);
    if (index === -1) return;

    const oldOrder = orders[index];
    const settings = DataService.getSettings();
    const globalTaxRate = settings.taxRate;
    
    // Handle Stock Adjustments based on status change
    
    // Scenario 1: PENDING -> COMPLETED (Deduct Stock)
    if (oldOrder.status !== 'COMPLETED' && updatedOrder.status === 'COMPLETED') {
        updatedOrder.items.forEach(item => {
             const itemBaseTotal = item.quantity * item.price;
             const itemTaxAmount = itemBaseTotal * (globalTaxRate / 100);

             DataService.adjustStock({
               type: 'OUT',
               itemId: item.itemId,
               itemName: item.itemName,
               quantity: item.quantity,
               price: item.price,
               taxRate: globalTaxRate,
               taxAmount: itemTaxAmount,
               totalAmount: itemBaseTotal + itemTaxAmount,
               date: new Date().toISOString(),
               partnerName: updatedOrder.customerName,
               reference: updatedOrder.orderNumber
           });
        });
    }
    
    // Scenario 2: COMPLETED -> CANCELLED (Restock / Reverse Transaction)
    if (oldOrder.status === 'COMPLETED' && updatedOrder.status === 'CANCELLED') {
        updatedOrder.items.forEach(item => {
             DataService.adjustStock({
               type: 'IN', // Restock
               itemId: item.itemId,
               itemName: item.itemName,
               quantity: item.quantity,
               price: item.price, 
               // Reverse transaction usually doesn't generate tax liability, but we record it to balance stock
               date: new Date().toISOString(),
               partnerName: updatedOrder.customerName,
               reference: `REFUND-${updatedOrder.orderNumber}`
           });
        });
    }

    orders[index] = updatedOrder;
    save('orders', orders);
  },

  // Metrics
  getMetrics: (): DashboardMetrics => {
    const items = load('inventory_items', INITIAL_ITEMS);
    const transactions = load('transactions', INITIAL_TRANSACTIONS);
    const today = new Date().toISOString().split('T')[0];

    const totalStockValue = items.reduce((acc, item) => acc + (item.stockQuantity * item.sellingPrice), 0);
    const lowStockCount = items.filter(i => i.stockQuantity <= i.minStockLevel).length;
    
    const todaySales = transactions
        .filter(t => t.type === 'OUT' && t.date.startsWith(today))
        .reduce((acc, t) => acc + t.totalAmount, 0);
    
    const monthlySales = transactions
        .filter(t => t.type === 'OUT') // simplified for demo
        .reduce((acc, t) => acc + t.totalAmount, 0);

    return {
      totalItems: items.length,
      totalStockValue,
      lowStockCount,
      todaySales,
      monthlySales,
      monthlyPurchases: transactions.filter(t => t.type === 'IN').reduce((acc, t) => acc + t.totalAmount, 0)
    };
  },

  // EOQ Calculation
  calculateEOQ: (annualDemand: number, orderingCost: number, holdingCost: number): number => {
    if (holdingCost === 0) return 0;
    return Math.round(Math.sqrt((2 * annualDemand * orderingCost) / holdingCost));
  },

  // User Management
  getUsers: (): User[] => load('users', INITIAL_USERS),
  
  saveUser: (user: User) => {
      const users = load('users', INITIAL_USERS);
      const index = users.findIndex(u => u.id === user.id);
      if (index >= 0) {
          users[index] = user;
      } else {
          users.push({...user, id: Math.random().toString(36).substr(2, 9)});
      }
      save('users', users);
  },

  deleteUser: (id: string) => {
      const users = load('users', INITIAL_USERS).filter(u => u.id !== id);
      save('users', users);
  },

  // Settings
  getSettings: (): AppSettings => load('app_settings', INITIAL_SETTINGS),
  
  updateSettings: (settings: AppSettings) => save('app_settings', settings)
};