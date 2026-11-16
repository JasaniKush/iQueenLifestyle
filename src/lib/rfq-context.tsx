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

interface RfqContextType {
  items: RfqItem[];
  addItem: (item: RfqItem) => void;
  updateQuantity: (index: number, quantity: number) => void;
  removeItem: (index: number) => void;
  clearCart: () => void;
  totalUnits: number;
  uniqueStylesCount: number;
  generateWhatsAppLink: (destinationCountry?: string) => string;
}

const RfqContext = createContext<RfqContextType>({
  items: [],
  addItem: () => {},
  updateQuantity: () => {},
  removeItem: () => {},
  clearCart: () => {},
  totalUnits: 0,
  uniqueStylesCount: 0,
  generateWhatsAppLink: () => '',
});

export const RfqProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<RfqItem[]>([]);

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

  const totalUnits = items.reduce((acc, curr) => acc + curr.quantity, 0);
  const uniqueStylesCount = new Set(items.map((i) => i.productId)).size;

  const generateWhatsAppLink = (destinationCountry?: string) => {
    const phoneNumber = '+919820012345';
    let text = `*iQueen Lifestyle — Wholesale RFQ Enquiry*\n`;
    text += `Hello, I would like to request an international export quotation for the following bulk styles:\n\n`;

    items.forEach((item, idx) => {
      text += `${idx + 1}. *${item.product.title}* (SKU: ${item.product.sku})\n`;
      text += `   • Color: ${item.color} | Size: ${item.size} | Qty: ${item.quantity} pcs\n`;
      if (item.targetPriceNote) {
        text += `   • Note: ${item.targetPriceNote}\n`;
      }
    });

    text += `\n*Total Units Requested:* ${totalUnits} pcs\n`;
    if (destinationCountry) {
      text += `*Destination Country:* ${destinationCountry}\n`;
    }
    text += `\nPlease provide FOB/CIF Mumbai pricing and production lead time.`;

    return `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
  };

  return (
    <RfqContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalUnits,
        uniqueStylesCount,
        generateWhatsAppLink,
      }}
    >
      {children}
    </RfqContext.Provider>
  );
};

export const useRfq = () => useContext(RfqContext);
