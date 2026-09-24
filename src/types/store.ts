export type OrderStatus =
  | 'aguardando_contato'
  | 'aguardando_pagamento'
  | 'pagamento_confirmado'
  | 'pedido_confirmado'
  | 'em_preparacao'
  | 'pronto_retirada_envio'
  | 'concluido'
  | 'cancelado'
  | 'reserva_expirada';

export type PaymentMethod = 'pix' | 'cartao' | 'dinheiro' | 'outro';

export type MovementType =
  | 'venda_online'
  | 'venda_presencial'
  | 'ajuste_manual'
  | 'entrada'
  | 'devolucao'
  | 'cancelamento'
  | 'conversao_reserva'
  | 'correcao_admin';

export interface StoreSettings {
  id: string;
  whatsapp_phone: string;
  main_city: string;
  main_state: string;
  pix_discount_local: number; // e.g. 10 (%)
  pix_discount_other: number; // e.g. 5 (%)
  reservation_duration_minutes: number; // e.g. 30 (min)
  low_stock_threshold: number; // e.g. 2
  whatsapp_template: string;
  ai_monthly_limit: number; // e.g. 40
  bg_removal_monthly_limit: number; // e.g. 100
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  color_name: string;
  color_value: string;
  size: string;
  physical_stock: number;
}

export interface DbProduct {
  id: string;
  slug: string;
  name: string;
  gender: 'feminino' | 'masculino' | 'unissex';
  category: string;
  price: number;
  promotional_price?: number;
  description: string;
  images: string[];
  featured: boolean;
  new_arrival: boolean;
  collection?: string;
  public_target?: string;
  material?: string;
  active: boolean;
  variants?: ProductVariant[];
  created_at?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string;
  product_name: string;
  color_name: string;
  size: string;
  unit_price: number;
  quantity: number;
  image?: string;
}

export interface Order {
  id: string; // Formatted NEK-000125
  order_number: number;
  client_name: string;
  client_email?: string;
  client_cpf?: string;
  client_phone: string;
  cep: string;
  address: string;
  number: string;
  complement?: string;
  bairro: string;
  city: string;
  state: string;
  cep_validated: boolean;
  delivery_option: string;
  payment_method: PaymentMethod;
  subtotal: number;
  discount_percentage: number;
  discount_amount: number;
  total: number;
  status: OrderStatus;
  attendant_notes?: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface StockReservation {
  id: string;
  order_id: string;
  variant_id: string;
  quantity: number;
  status: 'active' | 'converted' | 'cancelled' | 'expired';
  expires_at: string;
  created_at: string;
}

export interface InventoryMovement {
  id: string;
  product_id: string;
  variant_id: string;
  product_name?: string;
  variant_info?: string;
  quantity: number;
  type: MovementType;
  previous_stock: number;
  new_stock: number;
  user_admin: string;
  related_order_id?: string;
  observation?: string;
  created_at: string;
}

export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge?: string;
  gia?: string;
  ddd?: string;
  siafi?: string;
  erro?: boolean;
}
