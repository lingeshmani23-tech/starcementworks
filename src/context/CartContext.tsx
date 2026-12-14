import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product, ProductVariant, CustomerInfo, Order, OrderDeliveryType, OrderType, Negotiation, Branch } from '../types/index';
import { StorageService } from '../services/storageService';
import { DINDIGUL_BRANCHES } from '../config/businessConfig';

const CART_KEY = 'scw_cart_items_v1';
const CUSTOMER_KEY = 'scw_customer_info_v1';
const BRANCH_KEY = 'scw_selected_branch_v1';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, variant?: ProductVariant, quantity?: number, openDrawer?: boolean) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  totalItemsCount: number;
  subtotal: number;
  hasCustomPricing: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  deliveryType: OrderDeliveryType;
  setDeliveryType: (type: OrderDeliveryType) => void;
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
  expectedUnitPrice: string;
  setExpectedUnitPrice: (price: string) => void;
  negotiationMessage: string;
  setNegotiationMessage: (msg: string) => void;
  customerInfo: CustomerInfo;
  setCustomerInfo: React.Dispatch<React.SetStateAction<CustomerInfo>>;
  selectedBranch: Branch;
  setSelectedBranch: (branch: Branch) => void;
  isBranchModalOpen: boolean;
  setIsBranchModalOpen: (open: boolean) => void;
  openBranchModal: () => void;
  closeBranchModal: () => void;
  submitOrder: (negotiate?: boolean) => Promise<{ order: Order; negotiation?: Negotiation }>;
}

const DEFAULT_CUSTOMER_INFO: CustomerInfo = {
  fullName: '',
  mobile: '',
  whatsapp: '',
  deliveryType: 'delivery',
  address: '',
  area: '',
  city: 'Dindigul',
  pincode: '624001',
  notes: '',
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(CART_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>(() => {
    try {
      const stored = localStorage.getItem(CUSTOMER_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_CUSTOMER_INFO;
    } catch {
      return DEFAULT_CUSTOMER_INFO;
    }
  });

  const [selectedBranch, setSelectedBranchState] = useState<Branch>(() => {
    try {
      const stored = localStorage.getItem(BRANCH_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const match = DINDIGUL_BRANCHES.find((b) => b.id === parsed.id);
        if (match) return match;
      }
    } catch {}
    return DINDIGUL_BRANCHES[0];
  });

  const [deliveryType, setDeliveryTypeState] = useState<OrderDeliveryType>(() => {
    return customerInfo.deliveryType || 'delivery';
  });

  const [orderType, setOrderType] = useState<OrderType>('standard');
  const [expectedUnitPrice, setExpectedUnitPrice] = useState<string>('');
  const [negotiationMessage, setNegotiationMessage] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customerInfo));
  }, [customerInfo]);

  useEffect(() => {
    localStorage.setItem(BRANCH_KEY, JSON.stringify(selectedBranch));
    setCustomerInfo((prev) => ({
      ...prev,
      selectedBranch,
      selectedBranchId: selectedBranch.id,
      selectedBranchName: selectedBranch.name,
    }));
  }, [selectedBranch]);

  const setSelectedBranch = (branch: Branch) => {
    setSelectedBranchState(branch);
    localStorage.setItem(BRANCH_KEY, JSON.stringify(branch));
    setCustomerInfo((prev) => ({
      ...prev,
      selectedBranch: branch,
      selectedBranchId: branch.id,
      selectedBranchName: branch.name,
    }));
  };

  const setDeliveryType = (type: OrderDeliveryType) => {
    setDeliveryTypeState(type);
    setCustomerInfo((prev) => ({ ...prev, deliveryType: type }));
  };

  const openBranchModal = () => setIsBranchModalOpen(true);
  const closeBranchModal = () => setIsBranchModalOpen(false);

  const addToCart = (
    product: Product,
    variant?: ProductVariant,
    quantity: number = 1,
    openDrawer: boolean = true
  ) => {
    const selectedVariant = variant || (product.variants && product.variants.length > 0 ? product.variants[0] : undefined);
    const cartItemId = `${product.id}_${selectedVariant ? selectedVariant.id : 'default'}`;

    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === cartItemId);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: cartItemId,
          product,
          selectedVariant,
          quantity: Math.max(1, quantity),
        },
      ];
    });

    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  const clearCart = () => {
    setItems([]);
    localStorage.removeItem(CART_KEY);
  };

  const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = items.reduce((acc, item) => {
    const price = item.selectedVariant?.price ?? item.product.price ?? 0;
    return acc + price * item.quantity;
  }, 0);

  const hasCustomPricing = items.some(
    (item) => item.selectedVariant?.price === undefined && item.product.price === undefined
  );

  const submitOrder = async (negotiate?: boolean): Promise<{ order: Order; negotiation?: Negotiation }> => {
    if (items.length === 0) {
      throw new Error('Cart is empty');
    }

    const isNeg = negotiate ?? (orderType === 'negotiation');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `SCW-${new Date().getFullYear()}-${randomSuffix}`;
    const now = new Date().toISOString();

    const orderItems = items.map((item) => {
      const unitPrice = item.selectedVariant?.price ?? item.product.price;
      const specsParts: string[] = [];
      if (item.selectedVariant?.diameter) specsParts.push(`Dia: ${item.selectedVariant.diameter}`);
      if (item.selectedVariant?.height) specsParts.push(`H: ${item.selectedVariant.height}`);
      if (item.selectedVariant?.thickness) specsParts.push(`Thk: ${item.selectedVariant.thickness}`);

      return {
        productId: item.product.id,
        productCode: item.product.code,
        productName: item.product.name,
        productNameTamil: item.product.nameTamil,
        variantId: item.selectedVariant?.id,
        variantName: item.selectedVariant?.name,
        variantSpecs: specsParts.join(' | ') || item.selectedVariant?.name,
        quantity: item.quantity,
        unitPrice,
        negotiatedUnitPrice: isNeg && expectedUnitPrice ? Number(expectedUnitPrice) : undefined,
        totalPrice: unitPrice ? unitPrice * item.quantity : undefined,
      };
    });

    const deliveryCharge = 0;

    const newOrder: Order = {
      id: orderNumber,
      orderNumber,
      orderType: isNeg ? 'negotiation' : 'standard',
      isNegotiated: isNeg,
      selectedBranch,
      selectedBranchId: selectedBranch.id,
      selectedBranchName: selectedBranch.name,
      customer: {
        ...customerInfo,
        deliveryType,
        selectedBranch,
        selectedBranchId: selectedBranch.id,
        selectedBranchName: selectedBranch.name,
        whatsapp: customerInfo.whatsapp || customerInfo.mobile,
      },
      items: orderItems,
      subtotal: hasCustomPricing ? undefined : subtotal,
      hasCustomPricing,
      deliveryCharge,
      deliveryChargeNote: 'Final delivery charge confirmed by Star Cement Works team based on distance & load.',
      discount: 0,
      total: hasCustomPricing ? undefined : subtotal + deliveryCharge,
      status: isNeg ? 'NEGOTIATION_PENDING' : 'NEW',
      statusNotes: isNeg ? 'Price negotiation requested by customer.' : undefined,
      createdAt: now,
      updatedAt: now,
    };

    const savedOrder = await StorageService.createOrder(newOrder);

    let createdNegotiation: Negotiation | undefined;

    if (isNeg && items.length > 0) {
      const primaryItem = items[0];
      const parsedExpected = expectedUnitPrice ? Number(expectedUnitPrice) : (primaryItem.selectedVariant?.price ?? primaryItem.product.price ?? 400);
      const multiItemNote = items.length > 1
        ? ` (Includes ${items.map((i) => `${i.product.name} × ${i.quantity}`).join(', ')})`
        : '';

      createdNegotiation = await StorageService.createNegotiation({
        order: savedOrder,
        productId: primaryItem.product.id,
        productCode: primaryItem.product.code,
        productName: primaryItem.product.name,
        productNameTamil: primaryItem.product.nameTamil,
        variantId: primaryItem.selectedVariant?.id,
        variantName: primaryItem.selectedVariant?.name,
        variantSpecs: primaryItem.selectedVariant ? `${primaryItem.selectedVariant.diameter || ''} ${primaryItem.selectedVariant.height || ''}`.trim() : undefined,
        quantity: items.length > 1 ? totalItemsCount : primaryItem.quantity,
        referencePrice: primaryItem.selectedVariant?.price ?? primaryItem.product.price,
        minAllowedPrice: primaryItem.selectedVariant?.minAllowedPrice ?? primaryItem.product.minAllowedPrice,
        expectedUnitPrice: parsedExpected,
        customerMessage: `${negotiationMessage || customerInfo.notes || `[Branch: ${selectedBranch.name}] Requesting best bulk price.`}${multiItemNote}`,
      });
    }

    clearCart();
    setOrderType('standard');
    setExpectedUnitPrice('');
    setNegotiationMessage('');
    return { order: savedOrder, negotiation: createdNegotiation };
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItemsCount,
        subtotal,
        hasCustomPricing,
        isCartOpen,
        setIsCartOpen,
        deliveryType,
        setDeliveryType,
        orderType,
        setOrderType,
        expectedUnitPrice,
        setExpectedUnitPrice,
        negotiationMessage,
        setNegotiationMessage,
        customerInfo,
        setCustomerInfo,
        selectedBranch,
        setSelectedBranch,
        isBranchModalOpen,
        setIsBranchModalOpen,
        openBranchModal,
        closeBranchModal,
        submitOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
