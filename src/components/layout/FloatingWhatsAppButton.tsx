'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useRfq } from '@/lib/rfq-context';

const WHATSAPP_NUMBER = '919601193420';
const PREFILLED_MESSAGE =
  "Hello iQueen Lifestyle! I'm interested in your women's Western Wear collection. Please share your latest catalogue and wholesale details.";

export const FloatingWhatsAppButton: React.FC = () => {
  const pathname = usePathname();
  const { items } = useRfq();

  // Keep admin workspace uncluttered
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const isCatalogueListWithStickyCart = pathname === '/catalogue' && items.length > 0;
  const isProductDetailPage = Boolean(pathname && pathname.startsWith('/catalogue/'));

  let positionClasses = 'bottom-[76px] right-4 lg:bottom-6 lg:right-6';
  if (isCatalogueListWithStickyCart) {
    positionClasses = 'bottom-[138px] right-4 lg:bottom-[88px] lg:right-6';
  } else if (isProductDetailPage) {
    positionClasses = 'bottom-[142px] right-4 lg:bottom-6 lg:right-6';
  }

  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(PREFILLED_MESSAGE)}`;

  return (
    <div className={`fixed ${positionClasses} z-40 group flex items-center`}>
      {/* Subtle Desktop Tooltip */}
      <span
        role="tooltip"
        className="hidden md:block pointer-events-none mr-3 px-3 py-1.5 rounded-full bg-[#111111]/90 text-white text-xs font-medium whitespace-nowrap shadow-lg border border-white/10 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200"
      >
        Chat with us on WhatsApp
      </span>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with iQueen Lifestyle on WhatsApp"
        title="Chat with us on WhatsApp"
        className="w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#20BD5A] text-white flex items-center justify-center shadow-[0_8px_24px_rgba(37,211,102,0.35)] hover:shadow-[0_12px_28px_rgba(37,211,102,0.48)] transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#25D366]/60 focus:ring-offset-2"
      >
        {/* Official WhatsApp Glyph */}
        <svg
          viewBox="0 0 32 32"
          fill="currentColor"
          aria-hidden="true"
          className="w-7 h-7 sm:w-[30px] sm:h-[30px]"
        >
          <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.46 1.71 6.404L3.1 28.8l6.544-1.716a12.74 12.74 0 0 0 6.36 1.716h.006c7.058 0 12.796-5.74 12.796-12.8 0-3.42-1.332-6.634-3.75-9.052A12.717 12.717 0 0 0 16.004 3.2zm0 23.434h-.005a10.6 10.6 0 0 1-5.405-1.48l-.388-.23-3.884 1.018 1.036-3.786-.252-.402a10.576 10.576 0 0 1-1.622-5.654c0-5.854 4.764-10.618 10.624-10.618 2.836 0 5.502 1.104 7.508 3.112a10.553 10.553 0 0 1 3.108 7.506c0 5.856-4.764 10.62-10.62 10.62zm5.824-7.954c-.32-.16-1.89-.932-2.182-1.038-.292-.106-.504-.16-.716.16-.212.32-.822 1.038-1.008 1.252-.186.212-.372.24-.692.08-.32-.16-1.35-.498-2.572-1.586-.952-.848-1.594-1.896-1.78-2.216-.186-.32-.02-.492.14-.652.144-.144.32-.372.48-.558.16-.186.212-.32.32-.532.106-.212.052-.4-.026-.558-.08-.16-.716-1.726-.982-2.364-.258-.622-.52-.538-.716-.548-.186-.01-.4-.012-.612-.012-.212 0-.558.08-.85.4-.292.32-1.114 1.088-1.114 2.654 0 1.566 1.14 3.078 1.3 3.292.16.212 2.244 3.428 5.438 4.806.76.328 1.352.524 1.814.67.762.242 1.456.208 2.004.126.612-.092 1.89-.772 2.156-1.518.266-.746.266-1.384.186-1.518-.08-.132-.292-.212-.612-.372z" />
        </svg>
      </a>
    </div>
  );
};
