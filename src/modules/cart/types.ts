export interface CartItemInput {
  variantId: string;
  quantity: number;
}

export interface ValidatedCartItem {
  variantId: string;
  productId: string;
  productName: string;
  variantLabel: string | null;
  imageUrl: string | null;
  price: number;
  salePrice: number | null;
  effectivePrice: number;
  quantity: number;
  stockQty: number;
  isAvailable: boolean;
  unavailableReason?: string;
  priceChanged?: boolean;
}

export interface ValidatedCart {
  items: ValidatedCartItem[];
  subtotal: number;
  hasUnavailableItems: boolean;
}
