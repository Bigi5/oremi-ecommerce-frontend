export interface Product {
  id: string;
  name: string;
  category: 'fruits' | 'vegetables' | 'cereals' | 'baskets';
  price: number;
  unit: string;
  image: string;
  description: string;
  origin: string;
  farmer: string;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
