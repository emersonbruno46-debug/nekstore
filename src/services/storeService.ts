import { supabase } from '../lib/supabase';
import { products as initialStaticProducts } from '../data/products';
import type {
  StoreSettings,
  DbProduct,
  ProductVariant,
  Order,
  OrderItem,
  StockReservation,
  InventoryMovement,
  ViaCepResponse,
  OrderStatus,
  PaymentMethod
} from '../types/store';

// Product UI View Model
export interface StoreProductUI extends DbProduct {
  colors: { name: string; value: string }[];
  sizes: { size: string; available: boolean }[];
  variants: ProductVariant[];
}

// Storage keys
const STORAGE_KEYS = {
  SETTINGS: 'nek_store_settings',
  PRODUCTS: 'nek_store_products',
  VARIANTS: 'nek_store_variants',
  ORDERS: 'nek_store_orders',
  RESERVATIONS: 'nek_store_reservations',
  LEDGER: 'nek_store_ledger',
  ORDER_COUNTER: 'nek_store_order_counter',
  AI_USAGE: 'nek_store_ai_usage'
};

// Default Settings
export const DEFAULT_SETTINGS: StoreSettings = {
  id: 'default',
  whatsapp_phone: '5538900000000',
  main_city: 'Rio Pardo de Minas',
  main_state: 'MG',
  pix_discount_local: 10,
  pix_discount_other: 5,
  reservation_duration_minutes: 30,
  low_stock_threshold: 2,
  whatsapp_template: 'Olá! Gostaria de finalizar o pedido {{order_id}}.',
  ai_monthly_limit: 40,
  bg_removal_monthly_limit: 100,
  updated_at: new Date().toISOString()
};

// Safe JSON parser for localStorage
function getLocalData<T>(key: string, defaultValue: T): T {
  try {
    const data = localStorage.getItem(key);
    if (!data) return defaultValue;
    const parsed = JSON.parse(data);
    return parsed !== null && parsed !== undefined ? parsed : defaultValue;
  } catch (err) {
    console.error(`Error reading ${key} from localStorage:`, err);
    return defaultValue;
  }
}

function setLocalData<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error saving ${key} to localStorage:`, err);
  }
}

// Initial seed helper
function initializeSeedData() {
  const existingProducts = getLocalData<DbProduct[]>(STORAGE_KEYS.PRODUCTS, []);
  if (existingProducts.length === 0) {
    const productsList: DbProduct[] = [];
    const variantsList: ProductVariant[] = [];

    initialStaticProducts.forEach((p) => {
      const dbProd: DbProduct = {
        id: p.id,
        slug: p.slug,
        name: p.name,
        gender: p.gender,
        category: p.category,
        price: p.price,
        description: p.description,
        images: p.images,
        featured: p.featured,
        new_arrival: p.newArrival,
        collection: p.collection,
        active: true,
        created_at: new Date().toISOString()
      };
      productsList.push(dbProd);

      p.colors.forEach((color) => {
        p.sizes.forEach((s) => {
          const sku = `${p.slug.toUpperCase().slice(0, 4)}-${color.name.slice(0, 3).toUpperCase()}-${s.size}`;
          variantsList.push({
            id: `v-${p.id}-${color.name}-${s.size}`,
            product_id: p.id,
            sku,
            color_name: color.name,
            color_value: color.value,
            size: s.size,
            physical_stock: s.available ? 5 : 0
          });
        });
      });
    });

    setLocalData(STORAGE_KEYS.PRODUCTS, productsList);
    setLocalData(STORAGE_KEYS.VARIANTS, variantsList);
  }
}

initializeSeedData();

// Centralized State Machine Allowed Transitions
export const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  aguardando_contato: ['aguardando_pagamento', 'pagamento_confirmado', 'cancelado', 'reserva_expirada'],
  aguardando_pagamento: ['pagamento_confirmado', 'pedido_confirmado', 'cancelado', 'reserva_expirada'],
  pagamento_confirmado: ['pedido_confirmado', 'em_preparacao', 'cancelado'],
  pedido_confirmado: ['em_preparacao', 'pronto_retirada_envio', 'cancelado'],
  em_preparacao: ['pronto_retirada_envio', 'concluido', 'cancelado'],
  pronto_retirada_envio: ['concluido', 'cancelado'],
  concluido: [], // Terminal success
  cancelado: [], // Terminal cancel (cannot return by simple toggle)
  reserva_expirada: [] // Terminal expire (cannot return by simple toggle)
};

export const storeService = {
  // 1. Settings
  getSettings(): StoreSettings {
    return getLocalData<StoreSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  },

  async fetchSettingsAsync(): Promise<StoreSettings> {
    try {
      const { data, error } = await supabase.from('store_settings').select('*').single();
      if (data && !error) {
        setLocalData(STORAGE_KEYS.SETTINGS, data);
        return data as StoreSettings;
      }
    } catch {
      // Fallback
    }
    return this.getSettings();
  },

  saveSettings(settings: Partial<StoreSettings>): StoreSettings {
    const current = this.getSettings();
    const updated = { ...current, ...settings, updated_at: new Date().toISOString() };
    setLocalData(STORAGE_KEYS.SETTINGS, updated);

    Promise.resolve(supabase.from('store_settings').upsert(updated)).catch(() => {});
    return updated;
  },

  // 2. ViaCEP lookup
  async lookupCep(cep: string): Promise<{ success: boolean; data?: ViaCepResponse; manual?: boolean; message?: string }> {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) {
      return { success: false, manual: true, message: 'CEP deve conter 8 dígitos.' };
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`, {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        return { success: false, manual: true, message: 'Não foi possível consultar o CEP automaticamente.' };
      }

      const data: ViaCepResponse = await response.json();
      if (data.erro) {
        return { success: false, manual: true, message: 'CEP não encontrado.' };
      }

      return { success: true, data };
    } catch (err) {
      console.warn('ViaCEP lookup failed/timed out:', err);
      return { success: false, manual: true, message: 'Serviço de CEP indisponível. Preencha seu endereço manualmente.' };
    }
  },

  normalizeText(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  },

  // 3. Discount Calculator
  calculateDiscount(
    subtotal: number,
    paymentMethod: PaymentMethod,
    city: string,
    state: string,
    cepValidated: boolean
  ): { discountPercentage: number; discountAmount: number; total: number } {
    if (paymentMethod !== 'pix') {
      return { discountPercentage: 0, discountAmount: 0, total: subtotal };
    }

    const settings = this.getSettings();
    const isLocal =
      cepValidated &&
      this.normalizeText(city) === this.normalizeText(settings.main_city) &&
      this.normalizeText(state) === this.normalizeText(settings.main_state);

    const discountPercentage = isLocal ? settings.pix_discount_local : settings.pix_discount_other;
    const discountAmount = Number(((subtotal * discountPercentage) / 100).toFixed(2));
    const total = Number((subtotal - discountAmount).toFixed(2));

    return { discountPercentage, discountAmount, total };
  },

  // 4. Products & Stock (Single Source of Truth)
  getRawProducts(): DbProduct[] {
    return getLocalData<DbProduct[]>(STORAGE_KEYS.PRODUCTS, []);
  },

  getVariants(): ProductVariant[] {
    return getLocalData<ProductVariant[]>(STORAGE_KEYS.VARIANTS, []);
  },

  getProducts(includeInactive: boolean = false): StoreProductUI[] {
    const products = this.getRawProducts();
    const variants = this.getVariants();
    this.cleanExpiredReservations();

    const filtered = includeInactive ? products : products.filter((p) => p.active);

    return filtered.map((p) => {
      const prodVariants = variants.filter((v) => v.product_id === p.id);

      // Unique colors
      const colorMap = new Map<string, string>();
      prodVariants.forEach((v) => {
        if (!colorMap.has(v.color_name)) {
          colorMap.set(v.color_name, v.color_value || '#333333');
        }
      });
      const colors = Array.from(colorMap.entries()).map(([name, value]) => ({ name, value }));

      // Unique sizes with availability
      const sizeMap = new Map<string, boolean>();
      prodVariants.forEach((v) => {
        const available = this.getAvailableStock(v.id) > 0;
        const current = sizeMap.get(v.size) || false;
        sizeMap.set(v.size, current || available);
      });
      const sizes = Array.from(sizeMap.entries()).map(([size, available]) => ({ size, available }));

      return {
        ...p,
        variants: prodVariants,
        colors,
        sizes
      };
    });
  },

  getProductBySlug(slug: string): StoreProductUI | undefined {
    return this.getProducts(true).find((p) => p.slug === slug);
  },

  getProductById(id: string): StoreProductUI | undefined {
    return this.getProducts(true).find((p) => p.id === id);
  },

  getNewArrivals(): StoreProductUI[] {
    return this.getProducts().filter((p) => p.new_arrival);
  },

  getFeaturedProducts(): StoreProductUI[] {
    return this.getProducts().filter((p) => p.featured);
  },

  // Reservations Logic
  cleanExpiredReservations(): void {
    const reservations = getLocalData<StockReservation[]>(STORAGE_KEYS.RESERVATIONS, []);
    const now = new Date().toISOString();
    let updated = false;

    const cleaned = reservations.map((res) => {
      if (res.status === 'active' && res.expires_at < now) {
        updated = true;
        return { ...res, status: 'expired' as const };
      }
      return res;
    });

    if (updated) {
      setLocalData(STORAGE_KEYS.RESERVATIONS, cleaned);
    }
  },

  getActiveReservationsForVariant(variantId: string): number {
    const reservations = getLocalData<StockReservation[]>(STORAGE_KEYS.RESERVATIONS, []);
    const now = new Date().toISOString();

    return reservations
      .filter((r) => r.variant_id === variantId && r.status === 'active' && r.expires_at > now)
      .reduce((acc, r) => acc + r.quantity, 0);
  },

  getAvailableStock(variantId: string): number {
    const variants = this.getVariants();
    const variant = variants.find((v) => v.id === variantId);
    if (!variant) return 0;

    const activeReservations = this.getActiveReservationsForVariant(variantId);
    return Math.max(0, variant.physical_stock - activeReservations);
  },

  // 5. Order Generator
  generateOrderNumber(): { formattedId: string; number: number } {
    let counter = getLocalData<number>(STORAGE_KEYS.ORDER_COUNTER, 124);
    counter += 1;
    setLocalData(STORAGE_KEYS.ORDER_COUNTER, counter);
    const formattedId = `NEK-${String(counter).padStart(6, '0')}`;
    return { formattedId, number: counter };
  },

  // 6. Create Order with Server Price & Stock Recalculation
  createOrderWithReservation(params: {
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
    items: Array<{
      product_id: string;
      variant_id?: string;
      size: string;
      color: string;
      quantity: number;
    }>;
  }): { success: boolean; order?: Order; message?: string } {
    this.cleanExpiredReservations();
    const variants = this.getVariants();
    const rawProducts = this.getRawProducts();

    if (!params.items || params.items.length === 0) {
      return { success: false, message: 'O carrinho não possui itens para reservar.' };
    }

    // Consolidate duplicate variant items
    const consolidatedMap = new Map<string, { product_id: string; variant: ProductVariant; quantity: number }>();

    for (const item of params.items) {
      const qty = Math.max(1, Math.floor(item.quantity || 1));
      let variant = variants.find((v) => v.id === item.variant_id);
      if (!variant) {
        variant = variants.find(
          (v) => v.product_id === item.product_id && v.size === item.size && v.color_name === item.color
        );
      }

      if (!variant) {
        const prod = rawProducts.find((p) => p.id === item.product_id);
        return {
          success: false,
          message: `Variante ${item.color} / Tamanho ${item.size} não encontrada para ${prod?.name || 'o produto'}.`
        };
      }

      const existing = consolidatedMap.get(variant.id);
      if (existing) {
        existing.quantity += qty;
      } else {
        consolidatedMap.set(variant.id, { product_id: item.product_id, variant, quantity: qty });
      }
    }

    // Validate available stock for all consolidated items
    for (const [variantId, item] of consolidatedMap.entries()) {
      const available = this.getAvailableStock(variantId);
      const prod = rawProducts.find((p) => p.id === item.product_id);
      if (available < item.quantity) {
        return {
          success: false,
          message: `Estoque insuficiente para ${prod?.name || 'Produto'} (${item.variant.color_name} - ${item.variant.size}). Restantes: ${available}.`
        };
      }
    }

    // Recalculate totals on backend using OFFICIAL prices
    let subtotal = 0;
    const { formattedId, number } = this.generateOrderNumber();
    const now = new Date();
    const settings = this.getSettings();
    const expiresAt = new Date(now.getTime() + settings.reservation_duration_minutes * 60000).toISOString();

    const orderItems: OrderItem[] = [];
    let idx = 0;

    for (const [variantId, item] of consolidatedMap.entries()) {
      const prod = rawProducts.find((p) => p.id === item.product_id);
      const officialPrice = prod?.promotional_price && prod.promotional_price > 0 ? prod.promotional_price : (prod?.price || 0);
      subtotal += officialPrice * item.quantity;

      orderItems.push({
        id: `oi-${formattedId}-${idx++}`,
        order_id: formattedId,
        product_id: item.product_id,
        variant_id: variantId,
        product_name: prod?.name || 'Produto N & K',
        color_name: item.variant.color_name,
        size: item.variant.size,
        unit_price: officialPrice,
        quantity: item.quantity,
        image: prod?.images?.[0]
      });
    }

    const { discountPercentage, discountAmount, total } = this.calculateDiscount(
      subtotal,
      params.payment_method,
      params.city,
      params.state,
      params.cep_validated
    );

    const newOrder: Order = {
      id: formattedId,
      order_number: number,
      client_name: params.client_name,
      client_email: params.client_email,
      client_cpf: params.client_cpf,
      client_phone: params.client_phone,
      cep: params.cep,
      address: params.address,
      number: params.number,
      complement: params.complement,
      bairro: params.bairro,
      city: params.city,
      state: params.state,
      cep_validated: params.cep_validated,
      delivery_option: params.delivery_option,
      payment_method: params.payment_method,
      subtotal,
      discount_percentage: discountPercentage,
      discount_amount: discountAmount,
      total,
      status: 'aguardando_contato',
      items: orderItems,
      created_at: now.toISOString(),
      updated_at: now.toISOString()
    };

    // Save Order
    const orders = getLocalData<Order[]>(STORAGE_KEYS.ORDERS, []);
    orders.unshift(newOrder);
    setLocalData(STORAGE_KEYS.ORDERS, orders);

    // Save Stock Reservations & Log Ledger Movement
    const reservations = getLocalData<StockReservation[]>(STORAGE_KEYS.RESERVATIONS, []);
    orderItems.forEach((oi) => {
      reservations.push({
        id: `res-${formattedId}-${oi.variant_id}`,
        order_id: formattedId,
        variant_id: oi.variant_id,
        quantity: oi.quantity,
        status: 'active',
        expires_at: expiresAt,
        created_at: now.toISOString()
      });

      const prevAvailable = this.getAvailableStock(oi.variant_id) + oi.quantity;
      const newAvailable = this.getAvailableStock(oi.variant_id);

      this.logInventoryMovement({
        product_id: oi.product_id,
        variant_id: oi.variant_id,
        product_name: oi.product_name,
        variant_info: `${oi.color_name} / ${oi.size}`,
        quantity: oi.quantity,
        type: 'venda_online',
        previous_stock: prevAvailable,
        new_stock: newAvailable,
        user_admin: 'Cliente (Online)',
        related_order_id: formattedId,
        observation: `Reserva criada para pedido ${formattedId} (Expira em: ${new Date(expiresAt).toLocaleTimeString('pt-BR')})`
      });
    });

    setLocalData(STORAGE_KEYS.RESERVATIONS, reservations);

    // Background sync to Supabase
    Promise.resolve(supabase.from('orders').insert([newOrder])).catch(() => {});

    return { success: true, order: newOrder };
  },

  // 7. WhatsApp Message Formatter
  formatWhatsAppMessage(order: Order): string {
    const settings = this.getSettings();
    const phone = settings.whatsapp_phone.replace(/\D/g, '');

    let text = `Olá! Gostaria de confirmar e finalizar o pedido *${order.id}*.\n\n`;
    text += `*CLIENTE:* ${order.client_name}\n`;
    text += `*TELEFONE:* ${order.client_phone}\n\n`;
    text += `*ITENS SOLICITADOS:*\n`;

    order.items.forEach((item) => {
      const itemSubtotal = item.unit_price * item.quantity;
      text += `• ${item.quantity}x ${item.product_name}\n`;
      text += `  Cor: ${item.color_name} | Tam: ${item.size}\n`;
      text += `  Preço Un.: R$ ${item.unit_price.toFixed(2).replace('.', ',')} | Subtotal: R$ ${itemSubtotal.toFixed(2).replace('.', ',')}\n\n`;
    });

    text += `*SUBTOTAL:* R$ ${order.subtotal.toFixed(2).replace('.', ',')}\n`;
    if (order.discount_amount > 0) {
      text += `*DESCONTO PIX (${order.discount_percentage}%):* - R$ ${order.discount_amount.toFixed(2).replace('.', ',')}\n`;
    }
    text += `*TOTAL FINAL:* R$ ${order.total.toFixed(2).replace('.', ',')}\n`;
    text += `*PAGAMENTO:* ${order.payment_method.toUpperCase()}\n`;
    text += `*MODALIDADE:* ${order.delivery_option === 'retirada_loja' ? 'Retirada na Loja física' : 'Entrega em Domicílio'}\n\n`;

    if (order.delivery_option === 'retirada_loja') {
      text += `*LOCAL DE RETIRADA:* Loja N & K — ${settings.main_city}/${settings.main_state}\n`;
    } else {
      text += `*ENDEREÇO DE ENTREGA:*\n`;
      text += `${order.address}, ${order.number}${order.complement ? ' (' + order.complement + ')' : ''}\n`;
      text += `${order.bairro} — ${order.city}/${order.state}\n`;
      text += `CEP: ${order.cep}\n`;
    }

    text += `\nAguardo confirmação de pagamento e instruções para conclusão.`;

    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  },

  // 8. Orders Management & Centralized State Machine
  getOrders(): Order[] {
    return getLocalData<Order[]>(STORAGE_KEYS.ORDERS, []);
  },

  getOrderById(id: string): Order | undefined {
    return this.getOrders().find((o) => o.id === id);
  },

  updateOrderStatus(
    orderId: string,
    newStatus: OrderStatus,
    notes?: string
  ): { success: boolean; order?: Order; message?: string } {
    const orders = this.getOrders();
    const index = orders.findIndex((o) => o.id === orderId);
    if (index === -1) return { success: false, message: 'Pedido não encontrado.' };

    const order = orders[index];
    const previousStatus = order.status;

    if (previousStatus === newStatus) {
      if (notes !== undefined) {
        order.attendant_notes = notes;
        orders[index] = order;
        setLocalData(STORAGE_KEYS.ORDERS, orders);
      }
      return { success: true, order };
    }

    // Terminal Status Protection
    if (previousStatus === 'cancelado' || previousStatus === 'reserva_expirada') {
      return {
        success: false,
        message: `Não é possível alterar o status de um pedido ${previousStatus.replace('_', ' ')} por simples troca de status. Crie um novo pedido ou realize baixa manual.`
      };
    }

    // Execute Mandatory Consequences BEFORE persisting
    if (newStatus === 'pagamento_confirmado' || newStatus === 'pedido_confirmado') {
      const res = this.convertReservationToSale(orderId);
      if (!res.success) return res;
    } else if (newStatus === 'concluido') {
      if (previousStatus !== 'pagamento_confirmado' && previousStatus !== 'pedido_confirmado' && previousStatus !== 'em_preparacao' && previousStatus !== 'pronto_retirada_envio') {
        // Must convert reservation first
        const res = this.convertReservationToSale(orderId);
        if (!res.success) return res;
      }
    } else if (newStatus === 'cancelado') {
      this.cancelReservationAndReturnStock(orderId);
    }

    order.status = newStatus;
    if (notes !== undefined) order.attendant_notes = notes;
    order.updated_at = new Date().toISOString();

    orders[index] = order;
    setLocalData(STORAGE_KEYS.ORDERS, orders);

    return { success: true, order };
  },

  // Converts reservation to sale & reduces physical stock idempotently
  convertReservationToSale(orderId: string): { success: boolean; message?: string } {
    const reservations = getLocalData<StockReservation[]>(STORAGE_KEYS.RESERVATIONS, []);
    const orderReservations = reservations.filter((r) => r.order_id === orderId && r.status === 'active');

    // If no active reservations, check if already converted
    if (orderReservations.length === 0) {
      const alreadyConverted = reservations.some((r) => r.order_id === orderId && r.status === 'converted');
      if (alreadyConverted) {
        return { success: true }; // Idempotent success
      }
      return { success: false, message: 'Nenhuma reserva ativa encontrada para converter em venda.' };
    }

    const variants = this.getVariants();

    // Verify stock availability for physical conversion
    for (const res of orderReservations) {
      const variant = variants.find((v) => v.id === res.variant_id);
      if (!variant) return { success: false, message: `Variante ${res.variant_id} não encontrada.` };
      if (variant.physical_stock < res.quantity) {
        return {
          success: false,
          message: `Estoque físico insuficiente (${variant.physical_stock}) para converter a reserva do pedido ${orderId}.`
        };
      }
    }

    orderReservations.forEach((res) => {
      res.status = 'converted';
      const variant = variants.find((v) => v.id === res.variant_id)!;
      const prevStock = variant.physical_stock;
      variant.physical_stock = Math.max(0, variant.physical_stock - res.quantity);

      this.logInventoryMovement({
        product_id: variant.product_id,
        variant_id: variant.id,
        quantity: res.quantity,
        type: 'conversao_reserva',
        previous_stock: prevStock,
        new_stock: variant.physical_stock,
        user_admin: 'Admin (Confirmação Pagamento)',
        related_order_id: orderId,
        observation: `Reserva convertida em venda definitiva para o pedido ${orderId}`
      });
    });

    setLocalData(STORAGE_KEYS.RESERVATIONS, reservations);
    setLocalData(STORAGE_KEYS.VARIANTS, variants);
    return { success: true };
  },

  // Cancels reservation & restores physical stock if previously converted
  cancelReservationAndReturnStock(orderId: string): void {
    const reservations = getLocalData<StockReservation[]>(STORAGE_KEYS.RESERVATIONS, []);
    const orderReservations = reservations.filter(
      (r) => r.order_id === orderId && r.status !== 'cancelled' && r.status !== 'expired'
    );

    if (orderReservations.length === 0) return;

    const variants = this.getVariants();

    orderReservations.forEach((res) => {
      const wasConverted = res.status === 'converted';
      res.status = 'cancelled';

      const variant = variants.find((v) => v.id === res.variant_id);
      if (variant && wasConverted) {
        const prevStock = variant.physical_stock;
        variant.physical_stock += res.quantity;

        this.logInventoryMovement({
          product_id: variant.product_id,
          variant_id: variant.id,
          quantity: res.quantity,
          type: 'cancelamento',
          previous_stock: prevStock,
          new_stock: variant.physical_stock,
          user_admin: 'Admin (Cancelamento)',
          related_order_id: orderId,
          observation: `Devolução de estoque físico por cancelamento do pedido ${orderId}`
        });
      }
    });

    setLocalData(STORAGE_KEYS.RESERVATIONS, reservations);
    setLocalData(STORAGE_KEYS.VARIANTS, variants);
  },

  // 9. Physical Quick Sale
  registerQuickSale(params: {
    variant_id: string;
    quantity: number;
    user_admin?: string;
    observation?: string;
  }): { success: boolean; message?: string } {
    const variants = this.getVariants();
    const variant = variants.find((v) => v.id === params.variant_id);
    if (!variant) return { success: false, message: 'Variante não encontrada.' };

    const available = this.getAvailableStock(variant.id);
    if (available < params.quantity) {
      return {
        success: false,
        message: `Estoque disponível insuficiente para baixa rápida. Disponível: ${available}, Solicitado: ${params.quantity}.`
      };
    }

    const prevPhysical = variant.physical_stock;
    variant.physical_stock = Math.max(0, variant.physical_stock - params.quantity);

    setLocalData(STORAGE_KEYS.VARIANTS, variants);

    this.logInventoryMovement({
      product_id: variant.product_id,
      variant_id: variant.id,
      quantity: params.quantity,
      type: 'venda_presencial',
      previous_stock: prevPhysical,
      new_stock: variant.physical_stock,
      user_admin: params.user_admin || 'Admin Presencial',
      observation: params.observation || 'Venda presencial no balcão (Baixa rápida)'
    });

    return { success: true };
  },

  updateVariantStock(
    variantId: string,
    newPhysicalStock: number,
    type: 'ajuste_manual' | 'entrada' | 'correcao_admin',
    userAdmin: string = 'Admin',
    observation?: string
  ): void {
    const variants = this.getVariants();
    const variant = variants.find((v) => v.id === variantId);
    if (!variant) return;

    const prevStock = variant.physical_stock;
    const diff = newPhysicalStock - prevStock;
    variant.physical_stock = Math.max(0, newPhysicalStock);

    setLocalData(STORAGE_KEYS.VARIANTS, variants);

    this.logInventoryMovement({
      product_id: variant.product_id,
      variant_id: variant.id,
      quantity: Math.abs(diff),
      type,
      previous_stock: prevStock,
      new_stock: variant.physical_stock,
      user_admin: userAdmin,
      observation: observation || `Ajuste manual de estoque de ${prevStock} para ${variant.physical_stock}`
    });
  },

  // 10. Ledger / Movement Log
  getLedger(): InventoryMovement[] {
    return getLocalData<InventoryMovement[]>(STORAGE_KEYS.LEDGER, []);
  },

  logInventoryMovement(movement: Omit<InventoryMovement, 'id' | 'created_at'>): void {
    const ledger = this.getLedger();
    const newEntry: InventoryMovement = {
      ...movement,
      id: `mov-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      created_at: new Date().toISOString()
    };
    ledger.unshift(newEntry);
    setLocalData(STORAGE_KEYS.LEDGER, ledger);
  },

  // 11. Product Management
  saveProduct(product: DbProduct, variants: ProductVariant[]): void {
    const products = this.getRawProducts();
    const allVariants = this.getVariants();

    const pIndex = products.findIndex((p) => p.id === product.id);
    if (pIndex >= 0) {
      products[pIndex] = product;
    } else {
      products.unshift(product);
    }
    setLocalData(STORAGE_KEYS.PRODUCTS, products);

    const otherVariants = allVariants.filter((v) => v.product_id !== product.id);
    const updatedAllVariants = [...otherVariants, ...variants];
    setLocalData(STORAGE_KEYS.VARIANTS, updatedAllVariants);
  },

  deleteProduct(productId: string): void {
    const products = this.getRawProducts().filter((p) => p.id !== productId);
    const variants = this.getVariants().filter((v) => v.product_id !== productId);
    setLocalData(STORAGE_KEYS.PRODUCTS, products);
    setLocalData(STORAGE_KEYS.VARIANTS, variants);
  },

  // 12. AI Usage
  getAiUsage(): { aiUsed: number; bgRemovalUsed: number; currentMonth: string } {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const defaultData = { aiUsed: 12, bgRemovalUsed: 28, month: currentMonth };
    const saved = getLocalData(STORAGE_KEYS.AI_USAGE, defaultData);

    if (saved.month !== currentMonth) {
      const reset = { aiUsed: 0, bgRemovalUsed: 0, month: currentMonth };
      setLocalData(STORAGE_KEYS.AI_USAGE, reset);
      return { aiUsed: 0, bgRemovalUsed: 0, currentMonth };
    }

    return { aiUsed: saved.aiUsed, bgRemovalUsed: saved.bgRemovalUsed, currentMonth };
  },

  incrementAiUsage(type: 'ai_generation' | 'bg_removal'): void {
    const usage = this.getAiUsage();
    if (type === 'ai_generation') {
      usage.aiUsed += 1;
    } else {
      usage.bgRemovalUsed += 1;
    }
    setLocalData(STORAGE_KEYS.AI_USAGE, {
      aiUsed: usage.aiUsed,
      bgRemovalUsed: usage.bgRemovalUsed,
      month: usage.currentMonth
    });
  }
};
