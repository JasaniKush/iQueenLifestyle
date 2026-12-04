'use client';

import React from 'react';
import { useRfq } from '@/lib/rfq-context';
import { RfqDrawer } from './RfqDrawer';

export const GlobalRfqDrawer: React.FC = () => {
  const { isCartOpen, closeCart } = useRfq();
  return <RfqDrawer isOpen={isCartOpen} onClose={closeCart} />;
};
