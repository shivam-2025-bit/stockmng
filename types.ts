
export enum UserRole {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF',
  VIEWER = 'VIEWER'
}

export enum ItemCategory {
  ELECTRONICS = 'Electronics',
  FURNITURE = 'Furniture',
  GROCERY = 'Grocery',
  CLOTHING = 'Clothing',
  RAW_MATERIAL = 'Raw Material'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

export interface InventoryItem {
  id: string;
  itemCode: string;
  name: string;
  category: string;
  unit: string;
  stockQuantity: number;
  minStockLevel: number; // Reorder point
  reorderLevel: number; // Critical low
  purchasePrice: number;
  sellingPrice: number;
  hsnCode?: string;
  supplier?: string;
  annualDemand?: number; // For EOQ
  orderingCost?: number; // For EOQ
  holdingCost?: number; // For EOQ
}

export interface Transaction {
  id: string;
  type: 'IN' | 'OUT';
  date: string;
  itemId: string;
  itemName: string;
  quantity: number;
  price: number; // Purchase price for IN, Selling price for OUT
  taxRate?: number;
  taxAmount?: number;
  totalAmount: number;
  partnerName: string; // Supplier or Customer
  reference: string; // Invoice # or Order #
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  date: string;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
  items: Array<{
    itemId: string;
    itemName: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  subtotal: number;
  tax: number;
  discount: number;
  totalAmount: number;
}

export interface DashboardMetrics {
  totalItems: number;
  totalStockValue: number;
  lowStockCount: number;
  todaySales: number;
  monthlySales: number;
  monthlyPurchases: number;
}

export interface AiInsight {
  type: 'STOCK' | 'BUSINESS' | 'FORECAST';
  title: string;
  description: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  actionable?: boolean;
}

export interface AppSettings {
  businessName: string;
  contactEmail: string;
  phoneNumber: string;
  taxRate: number;
  currency: string;
  address: string;
  enableLowStockAlerts: boolean;
  enableDailyReports: boolean;
  // Subscription Fields
  subscriptionPlan?: 'Monthly' | 'Quarterly' | 'Yearly' | 'Free Trial';
  subscriptionStatus?: 'ACTIVE' | 'TRIAL' | 'EXPIRED';
  nextBillingDate?: string;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}
