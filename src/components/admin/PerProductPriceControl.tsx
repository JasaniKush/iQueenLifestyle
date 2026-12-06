'use client';

import React from 'react';
import { Tag } from 'lucide-react';

interface PerProductPriceControlProps {
  showPrice: boolean;
  price: string;
  currency: string;
  onToggleShowPrice: (next: boolean) => void;
  onChangePrice: (value: string) => void;
  onChangeCurrency: (value: string) => void;
}

export const PerProductPriceControl: React.FC<PerProductPriceControlProps> = ({
  showPrice,
  price,
  currency,
  onToggleShowPrice,
  onChangePrice,
  onChangeCurrency,
}) => {
  return (
    <div className="p-4 rounded-xl border border-charcoal-200 bg-charcoal-50/50 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <Tag className="w-3.5 h-3.5 text-gold-600" />
            <span className="text-xs font-semibold text-charcoal-900">
              Custom Price for This Product
            </span>
            <span
              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                showPrice
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-charcoal-100 text-charcoal-700 border-charcoal-300'
              }`}
            >
              {showPrice ? 'ON — Shown on This Product' : 'OFF — Default Hidden'}
            </span>
          </div>
          <p className="text-[11px] text-charcoal-500">
            {showPrice
              ? 'Customers will see the wholesale price entered below on this product only.'
              : 'Default OFF: Price will not be shown to customers for this product unless you turn this switch ON.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-bold uppercase text-charcoal-500">OFF</span>
          <button
            type="button"
            role="switch"
            aria-checked={showPrice}
            aria-label="Toggle custom price visibility for this product"
            onClick={() => onToggleShowPrice(!showPrice)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
              showPrice ? 'bg-emerald-600' : 'bg-charcoal-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                showPrice ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
          <span className="text-[11px] font-bold uppercase text-emerald-700">ON</span>
        </div>
      </div>

      {showPrice && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div>
            <select
              value={currency || 'INR'}
              onChange={(e) => onChangeCurrency(e.target.value)}
              aria-label="Product price currency"
              className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none bg-white font-semibold"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <input
              type="text"
              value={price}
              onChange={(e) => onChangePrice(e.target.value)}
              placeholder="e.g. 1250 or 24.50 per piece"
              aria-label="Product wholesale price"
              className="w-full px-3 py-2 text-xs border border-charcoal-300 rounded focus:border-gold-500 focus:outline-none font-mono bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
};
