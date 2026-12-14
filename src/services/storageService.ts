import { 
  Product, 
  Order, 
  AdminSettings, 
  OrderStatus, 
  Negotiation, 
  NegotiationOffer, 
  NegotiationStatus, 
  OfferSenderType, 
  OfferType 
} from '../types/index';
import { INITIAL_PRODUCTS } from '../data/initialData';
import { DEFAULT_BUSINESS_CONFIG } from '../config/businessConfig';
import { supabase, isSupabaseConfigured } from './supabase';

const PRODUCTS_KEY = 'scw_products_v1';
const ORDERS_KEY = 'scw_orders_v1';
const SETTINGS_KEY = 'scw_settings_v1';
const NEGOTIATIONS_KEY = 'scw_negotiations_v1';

export class StorageService {
  // -------------------------------------------------------------
  // PRODUCTS
  // -------------------------------------------------------------
  static async getProducts(): Promise<Product[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, product_variants(*)')
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          return data.map((item: any) => ({
            id: item.id,
            code: item.code,
            name: item.name,
            nameTamil: item.name_tamil,
            category: item.category,
            categoryNameEn: item.category_name_en,
            categoryNameTa: item.category_name_ta,
            description: item.description,
            descriptionTamil: item.description_tamil,
            imageUrl: item.image_url,
            price: item.price ? Number(item.price) : undefined,
            hasPrice: item.has_price,
            referencePrice: item.reference_price ? Number(item.reference_price) : undefined,
            minAllowedPrice: item.min_allowed_price ? Number(item.min_allowed_price) : undefined,
            isNegotiationEnabled: item.is_negotiation_enabled ?? true,
            bulkThreshold: item.bulk_threshold ?? 20,
            unit: item.unit,
            unitTamil: item.unit_tamil,
            stock: item.stock,
            isActive: item.is_active,
            isFeatured: item.is_featured,
            specificationsText: item.specifications_text,
            specificationsTextTamil: item.specifications_text_tamil,
            variants: (item.product_variants || []).map((v: any) => ({
              id: v.id,
              name: v.name,
              nameTamil: v.name_tamil,
              diameter: v.diameter,
              height: v.height,
              thickness: v.thickness,
              weight: v.weight,
              price: v.price ? Number(v.price) : undefined,
              minAllowedPrice: v.min_allowed_price ? Number(v.min_allowed_price) : undefined,
              stock: v.stock,
              isDefault: v.is_default,
            })),
            createdAt: item.created_at,
            updatedAt: item.updated_at,
          }));
        }
      } catch (err) {
        console.warn('Supabase fetch products failed, falling back to local storage:', err);
      }
    }

    // LocalStorage Fallback
    try {
      const stored = localStorage.getItem(PRODUCTS_KEY);
      if (stored) {
        const parsed: Product[] = JSON.parse(stored);
        let migrated = false;
        const normalized = parsed.map((p) => {
          if (p.imageUrl && p.imageUrl.includes('images.unsplash.com')) {
            const freshMatch = INITIAL_PRODUCTS.find((initP) => initP.id === p.id);
            migrated = true;
            return {
              ...p,
              imageUrl: freshMatch ? freshMatch.imageUrl : '/images/cement-rings.jpg',
            };
          }
          return p;
        });
        if (migrated) {
          localStorage.setItem(PRODUCTS_KEY, JSON.stringify(normalized));
        }
        return normalized;
      }
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  }

  static async saveProduct(product: Product): Promise<Product> {
    const products = await this.getProducts();
    const existingIndex = products.findIndex((p) => p.id === product.id);
    let updatedProducts: Product[];

    const now = new Date().toISOString();
    const productWithTimestamp = {
      ...product,
      updatedAt: now,
      createdAt: product.createdAt || now,
    };

    if (existingIndex >= 0) {
      updatedProducts = [...products];
      updatedProducts[existingIndex] = productWithTimestamp;
    } else {
      updatedProducts = [productWithTimestamp, ...products];
    }

    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updatedProducts));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('products').upsert({
          id: product.id,
          code: product.code,
          name: product.name,
          name_tamil: product.nameTamil,
          category: product.category,
          category_name_en: product.categoryNameEn,
          category_name_ta: product.categoryNameTa,
          description: product.description,
          description_tamil: product.descriptionTamil,
          image_url: product.imageUrl,
          price: product.price,
          has_price: product.hasPrice,
          reference_price: product.referencePrice,
          min_allowed_price: product.minAllowedPrice,
          is_negotiation_enabled: product.isNegotiationEnabled ?? true,
          bulk_threshold: product.bulkThreshold ?? 20,
          unit: product.unit,
          unit_tamil: product.unitTamil,
          stock: product.stock,
          is_active: product.isActive,
          is_featured: product.isFeatured || false,
          specifications_text: product.specificationsText,
          specifications_text_tamil: product.specificationsTextTamil,
          updated_at: now,
        });

        if (product.variants && product.variants.length > 0) {
          for (const variant of product.variants) {
            await supabase.from('product_variants').upsert({
              id: variant.id,
              product_id: product.id,
              name: variant.name,
              name_tamil: variant.nameTamil,
              diameter: variant.diameter,
              height: variant.height,
              thickness: variant.thickness,
              weight: variant.weight,
              price: variant.price,
              min_allowed_price: variant.minAllowedPrice,
              stock: variant.stock,
              is_default: variant.isDefault || false,
            });
          }
        }
      } catch (err) {
        console.warn('Supabase upsert product failed:', err);
      }
    }

    return productWithTimestamp;
  }

  static async deleteProduct(id: string): Promise<boolean> {
    const products = await this.getProducts();
    const updated = products.filter((p) => p.id !== id);
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('products').delete().eq('id', id);
      } catch (err) {
        console.warn('Supabase delete product failed:', err);
      }
    }
    return true;
  }

  // -------------------------------------------------------------
  // ORDERS
  // -------------------------------------------------------------
  static async getOrders(): Promise<Order[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .order('created_at', { ascending: false });

        if (!error && data) {
          return data.map((o: any) => ({
            id: o.id,
            orderNumber: o.order_number,
            orderType: o.order_type || 'standard',
            negotiationId: o.negotiation_id,
            isNegotiated: o.is_negotiated || false,
            customer: {
              fullName: o.customer_name,
              mobile: o.customer_mobile,
              whatsapp: o.customer_whatsapp,
              email: o.customer_email,
              deliveryType: o.delivery_type,
              address: o.delivery_address || '',
              area: o.delivery_area || '',
              city: o.delivery_city || 'Dindigul',
              pincode: o.delivery_pincode || '624001',
              notes: o.order_notes,
            },
            items: (o.order_items || []).map((item: any) => ({
              productId: item.product_id,
              productCode: item.product_code || '',
              productName: item.product_name,
              productNameTamil: item.product_name_tamil || '',
              variantId: item.variant_id,
              variantName: item.variant_name,
              variantSpecs: item.variant_specs,
              quantity: item.quantity,
              unitPrice: item.unit_price ? Number(item.unit_price) : undefined,
              negotiatedUnitPrice: item.negotiated_unit_price ? Number(item.negotiated_unit_price) : undefined,
              totalPrice: item.total_price ? Number(item.total_price) : undefined,
            })),
            subtotal: o.subtotal ? Number(o.subtotal) : undefined,
            hasCustomPricing: o.has_custom_pricing,
            deliveryCharge: Number(o.delivery_charge || 0),
            deliveryChargeNote: o.delivery_charge_note,
            discount: o.discount ? Number(o.discount) : undefined,
            total: o.total ? Number(o.total) : undefined,
            finalUnitPrice: o.final_unit_price ? Number(o.final_unit_price) : undefined,
            finalDeliveryCharge: o.final_delivery_charge ? Number(o.final_delivery_charge) : undefined,
            finalDiscount: o.final_discount ? Number(o.final_discount) : undefined,
            finalTotal: o.final_total ? Number(o.final_total) : undefined,
            status: o.status as OrderStatus,
            statusNotes: o.status_notes,
            createdAt: o.created_at,
            updatedAt: o.updated_at,
          }));
        }
      } catch (err) {
        console.warn('Supabase fetch orders failed, falling back to local storage:', err);
      }
    }

    try {
      const stored = localStorage.getItem(ORDERS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  static async getOrderById(orderIdOrNumber: string): Promise<Order | null> {
    const orders = await this.getOrders();
    const query = orderIdOrNumber.trim().toUpperCase();
    return orders.find(
      (o) => o.id.toUpperCase() === query || o.orderNumber.toUpperCase() === query
    ) || null;
  }

  static async getOrdersByPhone(phone: string): Promise<Order[]> {
    const cleanPhone = phone.replace(/\D/g, '');
    const orders = await this.getOrders();
    return orders.filter((o) => {
      const orderPhone = o.customer.mobile.replace(/\D/g, '');
      const orderWa = (o.customer.whatsapp || '').replace(/\D/g, '');
      return (cleanPhone && orderPhone.includes(cleanPhone)) || (cleanPhone && orderWa.includes(cleanPhone));
    });
  }

  static async createOrder(order: Order): Promise<Order> {
    const orders = await this.getOrders();
    const updated = [order, ...orders];
    localStorage.setItem(ORDERS_KEY, JSON.stringify(updated));

    if (isSupabaseConfigured && supabase) {
      try {
        const { error: orderError } = await supabase.from('orders').insert({
          id: order.id,
          order_number: order.orderNumber,
          order_type: order.orderType || 'standard',
          negotiation_id: order.negotiationId,
          is_negotiated: order.isNegotiated || false,
          customer_name: order.customer.fullName,
          customer_mobile: order.customer.mobile,
          customer_whatsapp: order.customer.whatsapp || order.customer.mobile,
          customer_email: order.customer.email,
          delivery_type: order.customer.deliveryType,
          delivery_address: order.customer.address,
          delivery_area: order.customer.area,
          delivery_city: order.customer.city,
          delivery_pincode: order.customer.pincode,
          order_notes: order.customer.notes,
          subtotal: order.subtotal,
          has_custom_pricing: order.hasCustomPricing,
          delivery_charge: order.deliveryCharge,
          delivery_charge_note: order.deliveryChargeNote,
          discount: order.discount,
          total: order.total,
          status: order.status,
          status_notes: order.statusNotes,
          created_at: order.createdAt,
          updated_at: order.updatedAt,
        });

        if (!orderError && order.items.length > 0) {
          const itemsToInsert = order.items.map((item) => ({
            order_id: order.id,
            product_id: item.productId,
            product_code: item.productCode,
            product_name: item.productName,
            product_name_tamil: item.productNameTamil,
            variant_id: item.variantId,
            variant_name: item.variantName,
            variant_specs: item.variantSpecs,
            quantity: item.quantity,
            unit_price: item.unitPrice,
            negotiated_unit_price: item.negotiatedUnitPrice,
            total_price: item.totalPrice,
          }));

          await supabase.from('order_items').insert(itemsToInsert);
        }
      } catch (err) {
        console.warn('Supabase create order error:', err);
      }
    }

    return order;
  }

  static async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    statusNotes?: string
  ): Promise<Order | null> {
    const orders = await this.getOrders();
    const index = orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);

    if (index === -1) return null;

    const now = new Date().toISOString();
    orders[index] = {
      ...orders[index],
      status,
      statusNotes: statusNotes !== undefined ? statusNotes : orders[index].statusNotes,
      updatedAt: now,
    };

    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('orders')
          .update({
            status,
            status_notes: statusNotes !== undefined ? statusNotes : orders[index].statusNotes,
            updated_at: now,
          })
          .eq('id', orders[index].id);
      } catch (err) {
        console.warn('Supabase update order status error:', err);
      }
    }

    return orders[index];
  }

  // -------------------------------------------------------------
  // NEGOTIATIONS SYSTEM
  // -------------------------------------------------------------
  static async getNegotiations(): Promise<Negotiation[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('negotiations')
          .select('*, negotiation_offers(*)')
          .order('updated_at', { ascending: false });

        if (!error && data) {
          return data.map((n: any) => ({
            id: n.id,
            orderId: n.order_id,
            orderNumber: n.order_number,
            customerId: n.customer_id,
            customerName: n.customer_name,
            customerMobile: n.customer_mobile,
            customerWhatsapp: n.customer_whatsapp,
            deliveryLocation: n.delivery_location,
            deliveryType: n.delivery_type,
            productId: n.product_id,
            productCode: n.product_code,
            productName: n.product_name,
            productNameTamil: n.product_name_tamil,
            variantId: n.variant_id,
            variantName: n.variant_name,
            variantSpecs: n.variant_specs,
            quantity: n.quantity,
            referencePrice: n.reference_price ? Number(n.reference_price) : undefined,
            minAllowedPrice: n.min_allowed_price ? Number(n.min_allowed_price) : undefined,
            customerExpectedPrice: n.customer_expected_price ? Number(n.customer_expected_price) : undefined,
            currentAdminOfferPrice: n.current_admin_offer_price ? Number(n.current_admin_offer_price) : undefined,
            currentDeliveryCharge: Number(n.current_delivery_charge || 0),
            currentDiscount: Number(n.current_discount || 0),
            currentTotal: n.current_total ? Number(n.current_total) : undefined,
            finalUnitPrice: n.final_unit_price ? Number(n.final_unit_price) : undefined,
            finalDeliveryCharge: n.final_delivery_charge ? Number(n.final_delivery_charge) : undefined,
            finalDiscount: n.final_discount ? Number(n.final_discount) : undefined,
            finalTotal: n.final_total ? Number(n.final_total) : undefined,
            status: n.status as NegotiationStatus,
            counterCount: n.counter_count || 0,
            maxCountersAllowed: n.max_counters_allowed || 3,
            offers: (n.negotiation_offers || [])
              .map((off: any) => ({
                id: off.id,
                negotiationId: off.negotiation_id,
                senderType: off.sender_type as OfferSenderType,
                senderId: off.sender_id,
                senderName: off.sender_name,
                offerType: off.offer_type as OfferType,
                pricePerUnit: Number(off.price_per_unit),
                quantity: off.quantity,
                deliveryCharge: Number(off.delivery_charge || 0),
                discount: Number(off.discount || 0),
                totalAmount: Number(off.total_amount),
                message: off.message || '',
                createdAt: off.created_at,
              }))
              .sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
            expiresAt: n.expires_at,
            createdAt: n.created_at,
            updatedAt: n.updated_at,
          }));
        }
      } catch (err) {
        console.warn('Supabase fetch negotiations failed, falling back to local storage:', err);
      }
    }

    try {
      const stored = localStorage.getItem(NEGOTIATIONS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  static async getNegotiationById(negotiationId: string): Promise<Negotiation | null> {
    const list = await this.getNegotiations();
    const query = negotiationId.trim().toUpperCase();
    return list.find((n) => n.id.toUpperCase() === query || n.orderNumber.toUpperCase() === query) || null;
  }

  static async getNegotiationByOrderId(orderId: string): Promise<Negotiation | null> {
    const list = await this.getNegotiations();
    const query = orderId.trim().toUpperCase();
    return list.find((n) => n.orderId.toUpperCase() === query || n.orderNumber.toUpperCase() === query) || null;
  }

  /**
   * Create a new price negotiation and its initial customer offer
   */
  static async createNegotiation(params: {
    order: Order;
    productId: string;
    productCode: string;
    productName: string;
    productNameTamil?: string;
    variantId?: string;
    variantName?: string;
    variantSpecs?: string;
    quantity: number;
    referencePrice?: number;
    minAllowedPrice?: number;
    expectedUnitPrice: number;
    customerMessage: string;
  }): Promise<Negotiation> {
    const settings = await this.getSettings();
    const now = new Date().toISOString();
    const negotiationId = `NEG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const initialTotal = params.expectedUnitPrice * params.quantity;

    const initialOffer: NegotiationOffer = {
      id: `off-${Date.now()}-1`,
      negotiationId,
      senderType: 'CUSTOMER',
      senderName: params.order.customer.fullName,
      offerType: 'INITIAL_REQUEST',
      pricePerUnit: params.expectedUnitPrice,
      quantity: params.quantity,
      deliveryCharge: 0,
      discount: 0,
      totalAmount: initialTotal,
      message: params.customerMessage || 'Requesting best bulk price.',
      createdAt: now,
    };

    const newNegotiation: Negotiation = {
      id: negotiationId,
      orderId: params.order.id,
      orderNumber: params.order.orderNumber,
      customerName: params.order.customer.fullName,
      customerMobile: params.order.customer.mobile,
      customerWhatsapp: params.order.customer.whatsapp || params.order.customer.mobile,
      deliveryLocation: `${params.order.customer.address}, ${params.order.customer.area || ''} ${params.order.customer.city}`,
      deliveryType: params.order.customer.deliveryType,
      productId: params.productId,
      productCode: params.productCode,
      productName: params.productName,
      productNameTamil: params.productNameTamil,
      variantId: params.variantId,
      variantName: params.variantName,
      variantSpecs: params.variantSpecs,
      quantity: params.quantity,
      referencePrice: params.referencePrice,
      minAllowedPrice: params.minAllowedPrice,
      customerExpectedPrice: params.expectedUnitPrice,
      currentAdminOfferPrice: undefined,
      currentDeliveryCharge: 0,
      currentDiscount: 0,
      currentTotal: initialTotal,
      status: 'CUSTOMER_OFFERED',
      counterCount: 0,
      maxCountersAllowed: settings.maxCounterOffers || 3,
      offers: [initialOffer],
      createdAt: now,
      updatedAt: now,
    };

    // Save to local storage
    const list = await this.getNegotiations();
    localStorage.setItem(NEGOTIATIONS_KEY, JSON.stringify([newNegotiation, ...list]));

    // Update order with negotiationId and status NEGOTIATION_PENDING
    const orders = await this.getOrders();
    const orderIdx = orders.findIndex((o) => o.id === params.order.id);
    if (orderIdx >= 0) {
      orders[orderIdx].negotiationId = negotiationId;
      orders[orderIdx].orderType = 'negotiation';
      orders[orderIdx].status = 'NEGOTIATION_PENDING';
      orders[orderIdx].updatedAt = now;
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    }

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('negotiations').insert({
          id: newNegotiation.id,
          order_id: newNegotiation.orderId,
          order_number: newNegotiation.orderNumber,
          customer_name: newNegotiation.customerName,
          customer_mobile: newNegotiation.customerMobile,
          customer_whatsapp: newNegotiation.customerWhatsapp,
          delivery_location: newNegotiation.deliveryLocation,
          delivery_type: newNegotiation.deliveryType,
          product_id: newNegotiation.productId,
          product_code: newNegotiation.productCode,
          product_name: newNegotiation.productName,
          product_name_tamil: newNegotiation.productNameTamil,
          variant_id: newNegotiation.variantId,
          variant_name: newNegotiation.variantName,
          variant_specs: newNegotiation.variantSpecs,
          quantity: newNegotiation.quantity,
          reference_price: newNegotiation.referencePrice,
          min_allowed_price: newNegotiation.minAllowedPrice,
          customer_expected_price: newNegotiation.customerExpectedPrice,
          current_total: newNegotiation.currentTotal,
          status: newNegotiation.status,
          counter_count: 0,
          max_counters_allowed: newNegotiation.maxCountersAllowed,
          created_at: now,
          updated_at: now,
        });

        await supabase.from('negotiation_offers').insert({
          id: initialOffer.id,
          negotiation_id: initialOffer.negotiationId,
          sender_type: initialOffer.senderType,
          sender_name: initialOffer.senderName,
          offer_type: initialOffer.offerType,
          price_per_unit: initialOffer.pricePerUnit,
          quantity: initialOffer.quantity,
          delivery_charge: initialOffer.deliveryCharge,
          discount: initialOffer.discount,
          total_amount: initialOffer.totalAmount,
          message: initialOffer.message,
          created_at: now,
        });

        await supabase
          .from('orders')
          .update({
            negotiation_id: negotiationId,
            order_type: 'negotiation',
            status: 'NEGOTIATION_PENDING',
            updated_at: now,
          })
          .eq('id', params.order.id);
      } catch (err) {
        console.warn('Supabase create negotiation failed:', err);
      }
    }

    return newNegotiation;
  }

  /**
   * Submit an offer or counter offer (from Admin or Customer)
   */
  static async addNegotiationOffer(params: {
    negotiationId: string;
    senderType: OfferSenderType;
    pricePerUnit: number;
    deliveryCharge?: number;
    discount?: number;
    message: string;
  }): Promise<Negotiation | null> {
    const list = await this.getNegotiations();
    const index = list.findIndex((n) => n.id === params.negotiationId);
    if (index === -1) return null;

    const neg = list[index];
    const settings = await this.getSettings();
    const now = new Date().toISOString();

    // Check counter limits for customer
    if (params.senderType === 'CUSTOMER' && neg.counterCount >= neg.maxCountersAllowed) {
      throw new Error(`Maximum negotiation counter attempts (${neg.maxCountersAllowed}) reached. Please contact Star Cement Works directly.`);
    }

    const deliveryCharge = Number(params.deliveryCharge || 0);
    const discount = Number(params.discount || 0);
    const calculatedTotal = (params.pricePerUnit * neg.quantity) + deliveryCharge - discount;

    let offerType: OfferType;
    let newStatus: NegotiationStatus;

    if (params.senderType === 'ADMIN') {
      offerType = neg.offers.some((o) => o.senderType === 'ADMIN') ? 'ADMIN_COUNTER' : 'ADMIN_OFFER';
      newStatus = 'ADMIN_COUNTERED';
    } else {
      offerType = 'CUSTOMER_COUNTER';
      newStatus = 'CUSTOMER_COUNTERED';
    }

    // Expiry calculation for Admin offers
    const validityHours = settings.offerValidityHours || 24;
    const expiresAt = params.senderType === 'ADMIN'
      ? new Date(Date.now() + validityHours * 3600 * 1000).toISOString()
      : neg.expiresAt;

    const newOffer: NegotiationOffer = {
      id: `off-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      negotiationId: neg.id,
      senderType: params.senderType,
      senderName: params.senderType === 'ADMIN' ? 'Star Cement Works' : neg.customerName,
      offerType,
      pricePerUnit: params.pricePerUnit,
      quantity: neg.quantity,
      deliveryCharge,
      discount,
      totalAmount: calculatedTotal,
      message: params.message || '',
      createdAt: now,
    };

    const updatedNegotiation: Negotiation = {
      ...neg,
      currentAdminOfferPrice: params.senderType === 'ADMIN' ? params.pricePerUnit : neg.currentAdminOfferPrice,
      customerExpectedPrice: params.senderType === 'CUSTOMER' ? params.pricePerUnit : neg.customerExpectedPrice,
      currentDeliveryCharge: deliveryCharge,
      currentDiscount: discount,
      currentTotal: calculatedTotal,
      status: newStatus,
      counterCount: params.senderType === 'CUSTOMER' ? neg.counterCount + 1 : neg.counterCount,
      offers: [...neg.offers, newOffer],
      expiresAt,
      updatedAt: now,
    };

    list[index] = updatedNegotiation;
    localStorage.setItem(NEGOTIATIONS_KEY, JSON.stringify(list));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('negotiations')
          .update({
            current_admin_offer_price: updatedNegotiation.currentAdminOfferPrice,
            customer_expected_price: updatedNegotiation.customerExpectedPrice,
            current_delivery_charge: updatedNegotiation.currentDeliveryCharge,
            current_discount: updatedNegotiation.currentDiscount,
            current_total: updatedNegotiation.currentTotal,
            status: updatedNegotiation.status,
            counter_count: updatedNegotiation.counterCount,
            expires_at: updatedNegotiation.expiresAt,
            updated_at: now,
          })
          .eq('id', neg.id);

        await supabase.from('negotiation_offers').insert({
          id: newOffer.id,
          negotiation_id: newOffer.negotiationId,
          sender_type: newOffer.senderType,
          sender_name: newOffer.senderName,
          offer_type: newOffer.offerType,
          price_per_unit: newOffer.pricePerUnit,
          quantity: newOffer.quantity,
          delivery_charge: newOffer.deliveryCharge,
          discount: newOffer.discount,
          total_amount: newOffer.totalAmount,
          message: newOffer.message,
          created_at: now,
        });
      } catch (err) {
        console.warn('Supabase add negotiation offer failed:', err);
      }
    }

    return updatedNegotiation;
  }

  /**
   * Accept an offer (by Admin or Customer) and lock final prices into the linked order
   */
  static async acceptNegotiation(params: {
    negotiationId: string;
    acceptedBy: OfferSenderType;
    message?: string;
  }): Promise<{ negotiation: Negotiation; order: Order }> {
    const list = await this.getNegotiations();
    const index = list.findIndex((n) => n.id === params.negotiationId);
    if (index === -1) throw new Error('Negotiation not found');

    const neg = list[index];
    const now = new Date().toISOString();

    // The agreed price is based on the last active offer or current totals
    const latestOffer = neg.offers[neg.offers.length - 1];
    const finalUnitPrice = latestOffer ? latestOffer.pricePerUnit : (neg.currentAdminOfferPrice || neg.customerExpectedPrice || 0);
    const finalDeliveryCharge = latestOffer ? latestOffer.deliveryCharge : (neg.currentDeliveryCharge || 0);
    const finalDiscount = latestOffer ? latestOffer.discount : (neg.currentDiscount || 0);
    const finalTotal = (finalUnitPrice * neg.quantity) + finalDeliveryCharge - finalDiscount;

    const acceptOffer: NegotiationOffer = {
      id: `off-${Date.now()}-accept`,
      negotiationId: neg.id,
      senderType: params.acceptedBy,
      senderName: params.acceptedBy === 'ADMIN' ? 'Star Cement Works' : neg.customerName,
      offerType: 'ACCEPTED',
      pricePerUnit: finalUnitPrice,
      quantity: neg.quantity,
      deliveryCharge: finalDeliveryCharge,
      discount: finalDiscount,
      totalAmount: finalTotal,
      message: params.message || (params.acceptedBy === 'ADMIN' ? 'Offer accepted by Star Cement Works.' : 'Offer accepted by customer.'),
      createdAt: now,
    };

    const updatedNegotiation: Negotiation = {
      ...neg,
      finalUnitPrice,
      finalDeliveryCharge,
      finalDiscount,
      finalTotal,
      status: 'ACCEPTED',
      offers: [...neg.offers, acceptOffer],
      updatedAt: now,
    };

    list[index] = updatedNegotiation;
    localStorage.setItem(NEGOTIATIONS_KEY, JSON.stringify(list));

    // Update Linked Order permanently
    const orders = await this.getOrders();
    const orderIndex = orders.findIndex((o) => o.id === neg.orderId || o.orderNumber === neg.orderNumber);
    if (orderIndex === -1) throw new Error('Linked order not found');

    const updatedOrder: Order = {
      ...orders[orderIndex],
      status: 'CONFIRMED',
      isNegotiated: true,
      subtotal: finalUnitPrice * neg.quantity,
      deliveryCharge: finalDeliveryCharge,
      discount: finalDiscount,
      total: finalTotal,
      finalUnitPrice,
      finalDeliveryCharge,
      finalDiscount,
      finalTotal,
      statusNotes: `Price agreed via negotiation #${neg.id} @ ₹${finalUnitPrice}/unit. Total: ₹${finalTotal.toLocaleString('en-IN')}`,
      updatedAt: now,
    };

    orders[orderIndex] = updatedOrder;
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('negotiations')
          .update({
            final_unit_price: finalUnitPrice,
            final_delivery_charge: finalDeliveryCharge,
            final_discount: finalDiscount,
            final_total: finalTotal,
            status: 'ACCEPTED',
            updated_at: now,
          })
          .eq('id', neg.id);

        await supabase.from('negotiation_offers').insert({
          id: acceptOffer.id,
          negotiation_id: acceptOffer.negotiationId,
          sender_type: acceptOffer.senderType,
          sender_name: acceptOffer.senderName,
          offer_type: 'ACCEPTED',
          price_per_unit: finalUnitPrice,
          quantity: neg.quantity,
          delivery_charge: finalDeliveryCharge,
          discount: finalDiscount,
          total_amount: finalTotal,
          message: acceptOffer.message,
          created_at: now,
        });

        await supabase
          .from('orders')
          .update({
            status: 'CONFIRMED',
            is_negotiated: true,
            subtotal: finalUnitPrice * neg.quantity,
            delivery_charge: finalDeliveryCharge,
            discount: finalDiscount,
            total: finalTotal,
            final_unit_price: finalUnitPrice,
            final_delivery_charge: finalDeliveryCharge,
            final_discount: finalDiscount,
            final_total: finalTotal,
            status_notes: updatedOrder.statusNotes,
            updated_at: now,
          })
          .eq('id', updatedOrder.id);
      } catch (err) {
        console.warn('Supabase accept negotiation failed:', err);
      }
    }

    return { negotiation: updatedNegotiation, order: updatedOrder };
  }

  /**
   * Reject / Decline negotiation
   */
  static async rejectNegotiation(params: {
    negotiationId: string;
    rejectedBy: OfferSenderType;
    reason?: string;
  }): Promise<Negotiation> {
    const list = await this.getNegotiations();
    const index = list.findIndex((n) => n.id === params.negotiationId);
    if (index === -1) throw new Error('Negotiation not found');

    const neg = list[index];
    const now = new Date().toISOString();

    const rejectOffer: NegotiationOffer = {
      id: `off-${Date.now()}-reject`,
      negotiationId: neg.id,
      senderType: params.rejectedBy,
      senderName: params.rejectedBy === 'ADMIN' ? 'Star Cement Works' : neg.customerName,
      offerType: 'REJECTED',
      pricePerUnit: neg.currentAdminOfferPrice || neg.customerExpectedPrice || 0,
      quantity: neg.quantity,
      deliveryCharge: neg.currentDeliveryCharge || 0,
      discount: 0,
      totalAmount: neg.currentTotal || 0,
      message: params.reason || 'Price negotiation declined.',
      createdAt: now,
    };

    const updatedNegotiation: Negotiation = {
      ...neg,
      status: 'REJECTED',
      offers: [...neg.offers, rejectOffer],
      updatedAt: now,
    };

    list[index] = updatedNegotiation;
    localStorage.setItem(NEGOTIATIONS_KEY, JSON.stringify(list));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('negotiations')
          .update({
            status: 'REJECTED',
            updated_at: now,
          })
          .eq('id', neg.id);

        await supabase.from('negotiation_offers').insert({
          id: rejectOffer.id,
          negotiation_id: rejectOffer.negotiationId,
          sender_type: rejectOffer.senderType,
          sender_name: rejectOffer.senderName,
          offer_type: 'REJECTED',
          price_per_unit: rejectOffer.pricePerUnit,
          quantity: neg.quantity,
          delivery_charge: rejectOffer.deliveryCharge,
          discount: 0,
          total_amount: rejectOffer.totalAmount,
          message: rejectOffer.message,
          created_at: now,
        });
      } catch (err) {
        console.warn('Supabase reject negotiation failed:', err);
      }
    }

    return updatedNegotiation;
  }

  // -------------------------------------------------------------
  // ADMIN & BUSINESS SETTINGS
  // -------------------------------------------------------------
  static async getSettings(): Promise<AdminSettings> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('admin_settings')
          .select('*')
          .limit(1)
          .single();

        if (!error && data) {
          return {
            businessName: data.business_name || DEFAULT_BUSINESS_CONFIG.businessName,
            businessNameTamil: data.business_name_tamil || DEFAULT_BUSINESS_CONFIG.businessNameTamil,
            phonePrimary: data.phone_primary || DEFAULT_BUSINESS_CONFIG.phonePrimary,
            phoneSecondary: data.phone_secondary || DEFAULT_BUSINESS_CONFIG.phoneSecondary,
            phoneUnverified: data.phone_unverified || DEFAULT_BUSINESS_CONFIG.phoneUnverified,
            showUnverifiedPhone: Boolean(data.show_unverified_phone),
            whatsappNumber: data.whatsapp_number || DEFAULT_BUSINESS_CONFIG.whatsappNumber,
            addressDisplay: data.address_display || DEFAULT_BUSINESS_CONFIG.addressDisplay,
            addressFull: data.address_full || DEFAULT_BUSINESS_CONFIG.addressFull,
            city: data.city || DEFAULT_BUSINESS_CONFIG.city,
            state: data.state || DEFAULT_BUSINESS_CONFIG.state,
            pincode: data.pincode || DEFAULT_BUSINESS_CONFIG.pincode,
            googleRating: Number(data.google_rating || DEFAULT_BUSINESS_CONFIG.googleRating),
            googleReviewCount: Number(data.google_review_count || DEFAULT_BUSINESS_CONFIG.googleReviewCount),
            googleBusinessUrl: data.google_business_url || DEFAULT_BUSINESS_CONFIG.googleBusinessUrl,
            deliveryChargeBase: Number(data.delivery_charge_base || DEFAULT_BUSINESS_CONFIG.deliveryChargeBase),
            freeDeliveryMinAmount: Number(data.free_delivery_min_amount || DEFAULT_BUSINESS_CONFIG.freeDeliveryMinAmount),
            deliveryNotes: data.delivery_notes || DEFAULT_BUSINESS_CONFIG.deliveryNotes,
            adminPin: data.admin_pin || DEFAULT_BUSINESS_CONFIG.adminPin,
            defaultBulkThreshold: Number(data.default_bulk_threshold || DEFAULT_BUSINESS_CONFIG.defaultBulkThreshold),
            maxCounterOffers: Number(data.max_counter_offers || DEFAULT_BUSINESS_CONFIG.maxCounterOffers),
            offerValidityHours: Number(data.offer_validity_hours || DEFAULT_BUSINESS_CONFIG.offerValidityHours),
          };
        }
      } catch (err) {
        console.warn('Supabase fetch settings failed, using local storage:', err);
      }
    }

    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        return { ...DEFAULT_BUSINESS_CONFIG, ...JSON.parse(stored) };
      }
      return DEFAULT_BUSINESS_CONFIG;
    } catch {
      return DEFAULT_BUSINESS_CONFIG;
    }
  }

  static async updateSettings(settings: AdminSettings): Promise<AdminSettings> {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('admin_settings').upsert({
          id: 'primary_config',
          business_name: settings.businessName,
          business_name_tamil: settings.businessNameTamil,
          phone_primary: settings.phonePrimary,
          phone_secondary: settings.phoneSecondary,
          phone_unverified: settings.phoneUnverified,
          show_unverified_phone: settings.showUnverifiedPhone,
          whatsapp_number: settings.whatsappNumber,
          address_display: settings.addressDisplay,
          address_full: settings.addressFull,
          city: settings.city,
          state: settings.state,
          pincode: settings.pincode,
          google_rating: settings.googleRating,
          google_review_count: settings.googleReviewCount,
          google_business_url: settings.googleBusinessUrl,
          delivery_charge_base: settings.deliveryChargeBase,
          free_delivery_min_amount: settings.freeDeliveryMinAmount,
          delivery_notes: settings.deliveryNotes,
          admin_pin: settings.adminPin,
          default_bulk_threshold: settings.defaultBulkThreshold,
          max_counter_offers: settings.maxCounterOffers,
          offer_validity_hours: settings.offerValidityHours,
          updated_at: new Date().toISOString(),
        });
      } catch (err) {
        console.warn('Supabase save settings error:', err);
      }
    }

    return settings;
  }
}
