import React from 'react';
import { MessageCircle } from 'lucide-react';
import { WhatsappWidgetConfig } from '../types/traspaso';

interface WhatsAppFloatingButtonProps {
  config: WhatsappWidgetConfig;
}

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = ({ config }) => {
  if (!config || !config.enabled) return null;

  const cleanPhone = (config.phone || '').replace(/\D/g, '');
  if (!cleanPhone) return null;

  const encodedMessage = encodeURIComponent(
    config.message || 'Hola, me gustaría recibir asesoría sobre un traspaso.'
  );
  const href = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 group">
      {config.label && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-xl bg-[#0F1014] text-white text-xs font-semibold shadow-xl border border-white/10 group-hover:bg-[#181b22] transition-all"
        >
          {config.label}
        </a>
      )}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={config.label || 'Contactar por WhatsApp'}
        className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-2xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95 ring-4 ring-[#25D366]/20"
      >
        <MessageCircle className="w-7 h-7 fill-current" />
      </a>
    </div>
  );
};
