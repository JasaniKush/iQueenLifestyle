'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product } from '@/types/database';

export interface RfqItem {
  productId: string;
  product: Product;
  color: string;
  size: string;
  quantity: number;
  targetPriceNote?: string;
}

export const WHOLESALE_MOQ_TARGET = 100;

export interface MoqStatus {
  target: number;
  isReached: boolean;
  remaining: number;
  title: string;
  subtitle: string;
  percentage: number;
}

export function computeMoqStatus(totalUnits: number): MoqStatus {
  const target = WHOLESALE_MOQ_TARGET;
  const isReached = totalUnits >= target;
  const remaining = Math.max(0, target - totalUnits);

  let title = '';
  let subtitle = '';

  if (totalUnits === target) {
    title = '100 pieces — Minimum order quantity reached.';
    subtitle = 'Your combined wholesale order meets our export MOQ requirement.';
  } else if (totalUnits > target) {
    title = `${totalUnits} pieces — MOQ satisfied.`;
    subtitle = 'Your combined wholesale order meets our export MOQ requirement.';
  } else {
    title = `${totalUnits} / ${target} pieces`;
    if (remaining <= 20) {
      subtitle = `Only ${remaining} more pieces required.`;
    } else {
      subtitle = `Add ${remaining} more pieces to meet the wholesale MOQ.`;
    }
  }

  const percentage = Math.min(100, Math.round((totalUnits / target) * 100));

  return { target, isReached, remaining, title, subtitle, percentage };
}

interface RfqContextType {
  items: RfqItem[];
  addItem: (item: RfqItem) => void;
  addItems: (items: RfqItem[]) => void;
  updateQuantity: (index: number, quantity: number) => void;
  removeItem: (index: number) => void;
  clearCart: () => void;
  totalUnits: number;
  uniqueStylesCount: number;
  generateWhatsAppLink: (destinationCountry?: string) => string;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  moqStatus: MoqStatus;
}

const RfqContext = createContext<RfqContextType>({
  items: [],
  addItem: () => {},
  addItems: () => {},
  updateQuantity: () => {},
  removeItem: () => {},
  clearCart: () => {},
  totalUnits: 0,
  uniqueStylesCount: 0,
  generateWhatsAppLink: () => '',
  isCartOpen: false,
  openCart: () => {},
  closeCart: () => {},
  moqStatus: computeMoqStatus(0),
});

export const RfqProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<RfqItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  // Load from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('iqueen_rfq_cart');
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch (e) {}
  }, []);

  // Save to local storage
  useEffect(() => {
    try {
      localStorage.setItem('iqueen_rfq_cart', JSON.stringify(items));
    } catch (e) {}
  }, [items]);

  const addItem = (newItem: RfqItem) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) =>
          i.productId === newItem.productId &&
          i.color === newItem.color &&
          i.size === newItem.size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += newItem.quantity;
        return updated;
      }
      return [...prev, newItem];
    });
  };

  const addItems = (newItems: RfqItem[]) => {
    if (!newItems || newItems.length === 0) return;
    setItems((prev) => {
      const updated = [...prev];
      for (const newItem of newItems) {
        if (!newItem || newItem.quantity <= 0) continue;
        const existingIndex = updated.findIndex(
          (i) =>
            i.productId === newItem.productId &&
            i.color === newItem.color &&
            i.size === newItem.size
        );
        if (existingIndex > -1) {
          updated[existingIndex].quantity += newItem.quantity;
        } else {
          updated.push(newItem);
        }
      }
      return updated;
    });
  };

  const updateQuantity = (index: number, quantity: number) => {
    setItems((prev) => {
      const updated = [...prev];
      if (quantity <= 0) {
        updated.splice(index, 1);
      } else {
        updated[index].quantity = quantity;
      }
      return updated;
    });
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalUnits = items.reduce((acc, curr) => acc + (Number.isInteger(curr.quantity) && curr.quantity > 0 ? curr.quantity : 0), 0);
  const uniqueStylesCount = new Set(items.map((i) => i.productId)).size;
  const moqStatus = computeMoqStatus(totalUnits);

  const generateWhatsAppLink = (destinationCountry?: string) => {
    const phoneNumber = '+919601193420';
    let text = `*iQueen Lifestyle — Wholesale RFQ Enquiry*\n`;
    text += `Hello, I would like to request an international export quotation for the following bulk styles:\n\n`;

    items.forEach((item, idx) => {
      text += `${idx + 1}. *${item.product.title}* (SKU: ${item.product.sku})\n`;
      if (item.color === 'Standard Assortment' && item.size === 'Assorted') {
        text += `   • Qty: ${item.quantity} pcs\n`;
      } else {
        text += `   • Color: ${item.color} | Size: ${item.size} | Qty: ${item.quantity} pcs\n`;
      }
      if (item.targetPriceNote) {
        text += `   • Note: ${item.targetPriceNote}\n`;
      }
    });

    text += `\n*Total Units Requested:* ${totalUnits} pcs\n`;
    if (destinationCountry) {
      text += `*Destination Country:* ${destinationCountry}\n`;
    }
    text += `\nPlease provide FOB/CIF pricing and production lead time.`;

    return `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
  };

  return (
    <RfqContext.Provider
      value={{
        items,
        addItem,
        addItems,
        updateQuantity,
        removeItem,
        clearCart,
        totalUnits,
        uniqueStylesCount,
        generateWhatsAppLink,
        isCartOpen,
        openCart,
        closeCart,
        moqStatus,
      }}
    >
      {children}
    </RfqContext.Provider>
  );
};

export const useRfq = () => useContext(RfqContext);
