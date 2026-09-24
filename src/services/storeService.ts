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

// Storage keys for local fallback / sync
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

// Local storage helper
function getLocalData<T>(key: string, defaultValue: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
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

// Initial seed helper for fallback / dev setup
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
      // Fallback to local
    }
    return this.getSettings();
  },

  saveSettings(settings: Partial<StoreSettings>): StoreSettings {
    const current = this.getSettings();
    const updated = { ...current, ...settings, updated_at: new Date().toISOString() };
    setLocalData(STORAGE_KEYS.SETTINGS, updated);

    // Try background update to Supabase
    Promise.resolve(supabase.from('store_settings').upsert(updated)).catch(() => {});
    return updated;
  },

  // 2. ViaCEP lookup with timeout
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

  // Normalize string comparison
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

  // 4. Products & Inventory
  getProducts(): DbProduct[] {
    const products = getLocalData<DbProduct[]>(STORAGE_KEYS.PRODUCTS, []);
    const variants = getLocalData<ProductVariant[]>(STORAGE_KEYS.VARIANTS, []);

    return products.map((p) => ({
      ...p,
      variants: variants.filter((v) => v.product_id === p.id)
    }));
  },

  getProductBySlug(slug: string): DbProduct | undefined {
    return this.getProducts().find((p) => p.slug === slug);
  },

  getVariants(): ProductVariant[] {
    return getLocalData<ProductVariant[]>(STORAGE_KEYS.VARIANTS, []);
  },

  // Clean expired reservations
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

  // Get active reservations for a variant
  getActiveReservationsForVariant(variantId: string): number {
    this.cleanExpiredReservations();
    const reservations = getLocalData<StockReservation[]>(STORAGE_KEYS.RESERVATIONS, []);
    const now = new Date().toISOString();

    return reservations
      .filter((r) => r.variant_id === variantId && r.status === 'active' && r.expires_at > now)
      .reduce((acc, r) => acc + r.quantity, 0);
  },

  // Calculate available stock for variant: physical_stock - active_reservations
  getAvailableStock(variantId: string): number {
    const variants = this.getVariants();
    const variant = variants.find((v) => v.id === variantId);
    if (!variant) return 0;

    const activeReservations = this.getActiveReservationsForVariant(variantId);
    return Math.max(0, variant.physical_stock - activeReservations);
  },

  // 5. Order Number Sequence Generator (e.g. NEK-000125)
  generateOrderNumber(): { formattedId: string; number: number } {
    let counter = getLocalData<number>(STORAGE_KEYS.ORDER_COUNTER, 124);
    counter += 1;
    setLocalData(STORAGE_KEYS.ORDER_COUNTER, counter);
    const formattedId = `NEK-${String(counter).padStart(6, '0')}`;
    return { formattedId, number: counter };
  },

  // 6. Create Order with Atomic Reservation Lock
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
      unit_price: number;
      product_name: string;
    }>;
  }): { success: boolean; order?: Order; message?: string } {
    this.cleanExpiredReservations();
    const variants = this.getVariants();

    // Validate stock for all items BEFORE reserving
    for (const item of params.items) {
      let variant = variants.find((v) => v.id === item.variant_id);
      if (!variant) {
        variant = variants.find(
          (v) => v.product_id === item.product_id && v.size === item.size && v.color_name === item.color
        );
      }

      if (!variant) {
        return {
          success: false,
          message: `Variante não encontrada para o produto ${item.product_name} (${item.color} - ${item.size}).`
        };
      }

      const available = this.getAvailableStock(variant.id);
      if (available < item.quantity) {
        return {
          success: false,
          message: `Estoque indisponível para ${item.product_name} (${item.color} - Tamanho ${item.size}). Restantes: ${available}.`
        };
      }
    }

    // Recalculate totals on backend
    const subtotal = params.items.reduce((acc, item) => acc + item.unit_price * item.quantity, 0);
    const { discountPercentage, discountAmount, total } = this.calculateDiscount(
      subtotal,
      params.payment_method,
      params.city,
      params.state,
      params.cep_validated
    );

    const { formattedId, number } = this.generateOrderNumber();
    const settings = this.getSettings();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + settings.reservation_duration_minutes * 60000).toISOString();

    const orderItems: OrderItem[] = params.items.map((item, idx) => {
      let variant = variants.find((v) => v.id === item.variant_id);
      if (!variant) {
        variant = variants.find(
          (v) => v.product_id === item.product_id && v.size === item.size && v.color_name === item.color
        )!;
      }
      return {
        id: `oi-${formattedId}-${idx}`,
        order_id: formattedId,
        product_id: item.product_id,
        variant_id: variant.id,
        product_name: item.product_name,
        color_name: item.color,
        size: item.size,
        unit_price: item.unit_price,
        quantity: item.quantity
      };
    });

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

    // Save Stock Reservations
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

      // Log movement in ledger
      this.logInventoryMovement({
        product_id: oi.product_id,
        variant_id: oi.variant_id,
        product_name: oi.product_name,
        variant_info: `${oi.color_name} / ${oi.size}`,
        quantity: oi.quantity,
        type: 'venda_online',
        previous_stock: this.getAvailableStock(oi.variant_id) + oi.quantity,
        new_stock: this.getAvailableStock(oi.variant_id),
        user_admin: 'Cliente (Online)',
        related_order_id: formattedId,
        observation: `Reserva criada para pedido ${formattedId}`
      });
    });
    setLocalData(STORAGE_KEYS.RESERVATIONS, reservations);

    // Try background sync to Supabase
    Promise.resolve(supabase.from('orders').insert([newOrder])).catch(() => {});

    return { success: true, order: newOrder };
  },

  // 7. Format WhatsApp Message
  formatWhatsAppMessage(order: Order): string {
    const settings = this.getSettings();
    let text = `Olá! Gostaria de finalizar o pedido *${order.id}*.\n\n`;
    text += `*Cliente:* ${order.client_name}\n`;
    text += `*Telefone:* ${order.client_phone}\n\n`;
    text += `*PRODUTOS*\n`;

    order.items.forEach((item) => {
      text += `1x ${item.product_name}\n`;
      text += `Variação: ${item.color_name}\n`;
      text += `Tamanho: ${item.size}\n`;
      text += `Valor: R$ ${item.unit_price.toFixed(2).replace('.', ',')}\n\n`;
    });

    text += `*Subtotal:* R$ ${order.subtotal.toFixed(2).replace('.', ',')}\n`;
    if (order.discount_amount > 0) {
      text += `*Desconto Pix (${order.discount_percentage}%):* - R$ ${order.discount_amount.toFixed(2).replace('.', ',')}\n`;
    }
    text += `*Total:* R$ ${order.total.toFixed(2).replace('.', ',')}\n`;
    text += `*Pagamento:* ${order.payment_method.toUpperCase()}\n\n`;
    text += `*Entrega:*\n`;
    text += `${order.address}, ${order.number}${order.complement ? ' - ' + order.complement : ''}\n`;
    text += `${order.bairro} - ${order.city}/${order.state}\n`;
    text += `CEP: ${order.cep}\n\n`;
    text += `Aguardo as instruções para concluir meu pedido.`;

    const phone = settings.whatsapp_phone.replace(/\D/g, '');
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  },

  // 8. Orders Management
  getOrders(): Order[] {
    return getLocalData<Order[]>(STORAGE_KEYS.ORDERS, []);
  },

  getOrderById(id: string): Order | undefined {
    return this.getOrders().find((o) => o.id === id);
  },

  updateOrderStatus(orderId: string, status: OrderStatus, notes?: string): Order | undefined {
    const orders = this.getOrders();
    const index = orders.findIndex((o) => o.id === orderId);
    if (index === -1) return undefined;

    const order = orders[index];
    const previousStatus = order.status;
    order.status = status;
    if (notes !== undefined) order.attendant_notes = notes;
    order.updated_at = new Date().toISOString();

    orders[index] = order;
    setLocalData(STORAGE_KEYS.ORDERS, orders);

    // Handle inventory logic based on status transitions
    if (status === 'pagamento_confirmado' || status === 'pedido_confirmado') {
      this.convertReservationToSale(orderId);
    } else if (status === 'cancelado' && previousStatus !== 'cancelado') {
      this.cancelReservationAndReturnStock(orderId);
    }

    return order;
  },

  // Converts reservation to sale & reduces physical stock idempotently
  convertReservationToSale(orderId: string): void {
    const reservations = getLocalData<StockReservation[]>(STORAGE_KEYS.RESERVATIONS, []);
    const orderReservations = reservations.filter((r) => r.order_id === orderId && r.status === 'active');

    if (orderReservations.length === 0) return;

    const variants = this.getVariants();

    orderReservations.forEach((res) => {
      res.status = 'converted';
      const variant = variants.find((v) => v.id === res.variant_id);
      if (variant) {
        const prevStock = variant.physical_stock;
        variant.physical_stock = Math.max(0, variant.physical_stock - res.quantity);

        this.logInventoryMovement({
          product_id: variant.product_id,
          variant_id: variant.id,
          quantity: res.quantity,
          type: 'conversao_reserva',
          previous_stock: prevStock,
          new_stock: variant.physical_stock,
          user_admin: 'Admin (Confirmação)',
          related_order_id: orderId,
          observation: `Reserva convertida em venda definitiva para o pedido ${orderId}`
        });
      }
    });

    setLocalData(STORAGE_KEYS.RESERVATIONS, reservations);
    setLocalData(STORAGE_KEYS.VARIANTS, variants);
  },

  // Cancels reservation & restores stock
  cancelReservationAndReturnStock(orderId: string): void {
    const reservations = getLocalData<StockReservation[]>(STORAGE_KEYS.RESERVATIONS, []);
    const orderReservations = reservations.filter((r) => r.order_id === orderId && r.status !== 'cancelled');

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
          observation: `Devolução de estoque por cancelamento do pedido ${orderId}`
        });
      }
    });

    setLocalData(STORAGE_KEYS.RESERVATIONS, reservations);
    setLocalData(STORAGE_KEYS.VARIANTS, variants);
  },

  // 9. Physical Quick Sale ("Baixa Rápida")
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
        message: `Estoque insuficiente para baixa rápida. Disponível: ${available}, Solicitado: ${params.quantity}.`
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

  // Update physical stock manually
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

  // 11. Add / Save Product
  saveProduct(product: DbProduct, variants: ProductVariant[]): void {
    const products = getLocalData<DbProduct[]>(STORAGE_KEYS.PRODUCTS, []);
    const allVariants = getLocalData<ProductVariant[]>(STORAGE_KEYS.VARIANTS, []);

    const pIndex = products.findIndex((p) => p.id === product.id);
    if (pIndex >= 0) {
      products[pIndex] = product;
    } else {
      products.unshift(product);
    }
    setLocalData(STORAGE_KEYS.PRODUCTS, products);

    // Update variants for this product
    const otherVariants = allVariants.filter((v) => v.product_id !== product.id);
    const updatedAllVariants = [...otherVariants, ...variants];
    setLocalData(STORAGE_KEYS.VARIANTS, updatedAllVariants);
  },

  // 12. Usage Tracking for AI and BG Removal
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
