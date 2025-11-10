export interface Product {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  price: number;
  previousPrice?: number;
  notes?: string;
  lastUpdated: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  type: 'compra' | 'baixa';
  quantity: number;
  unit: string;
  priceAtTime: number; // Price of the product at the time of movement
  date: string; // ISO string date
}

export interface HistoricalValue {
  date: string;
  value: number;
}
