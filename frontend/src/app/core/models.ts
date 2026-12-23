export type BikeStatus = 'InStock' | 'Sold';

export interface Sale {
  saleDate: string;
  salePrice: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
}

export interface Bike {
  id: string;
  title: string;
  model: string;
  description: string;
  color: string;
  purchaseDate: string;
  boughtFrom: string;
  purchasePrice: number;
  extraCost: number;
  askingPrice: number;
  imageId: string | null;
  status: BikeStatus;
  sale: Sale | null;
  createdAt: string;
}

export interface BikeRequest {
  title: string;
  model: string;
  description: string;
  color: string;
  purchaseDate: string;
  boughtFrom: string;
  purchasePrice: number;
  extraCost: number;
  askingPrice: number;
}

export interface SellRequest {
  saleDate: string;
  salePrice: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
}

export interface PublicBike {
  id: string;
  title: string;
  model: string;
  description: string;
  color: string;
  askingPrice: number;
  imageUrl: string | null;
}

export interface DashboardData {
  from: string | null;
  to: string | null;
  purchases: { count: number; amount: number };
  sales: { count: number; revenue: number; costOfSold: number; profit: number };
  cash: { moneyIn: number; moneyOut: number; net: number };
  stock: { count: number; value: number };
  result: 'PROFIT' | 'LOSS' | 'BREAK-EVEN';
  profitMarginPercent: number;
  bestSellingModels: { model: string; unitsSold: number; revenue: number; profit: number }[];
  monthly: { month: string; bought: number; invested: number; sold: number; revenue: number; profit: number }[];
}

/** Total money spent on a bike: purchase price plus extra costs. */
export function bikeCost(b: Bike): number {
  return b.purchasePrice + b.extraCost;
}

/** Profit for a sold bike, or null if it is still in stock. */
export function bikeProfit(b: Bike): number | null {
  return b.sale ? b.sale.salePrice - bikeCost(b) : null;
}
