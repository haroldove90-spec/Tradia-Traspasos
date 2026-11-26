import React from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ExternalLink,
  MessageCircle,
  Globe,
} from 'lucide-react';
import { SiteSettings } from '../types/traspaso';
import { sanitizeUrl } from '../lib/supabase';

interface ContactSectionProps {
  settings: SiteSettings;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ settings }) => {
  const activePhones = (settings.contactPhones || []).filter((p) => p.active && p.number.trim());
  const activeEmails = (settings.contactEmails || []).filter((e) => e.active && e.email.trim());
  const activeLinks = (settings.contactLinks || []).filter((l) => l.active && l.url.trim());
  const activeSocials = (settings.socialLinks || []).filter((s) => s.active && s.url.trim());

  const cleanWa = (settings.whatsappWidget?.phone || settings.whatsappNumber || '').replace(/\D/g, '');
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        settings.whatsappWidget?.message || 'Hola, solicito información sobre traspasos.'
      )}`
    : '';

  return (
    <section id="contacto" className="py-16 bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-extrabold tracking-wide text-[#F6710C]">
            Atención Directa y Canales Oficiales
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F1014] tracking-tight mt-1">
            Contacto y Asesoría Personalizada
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-2">
            Comunícate con nuestro equipo para agendar citas confidenciales, valuar tu negocio o resolver dudas legales.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Teléfonos */}
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F1014] text-white flex items-center justify-center">
              <Phone className="w-5 h-5 text-[#F6710C]" />
            </div>
            <h3 className="text-sm font-bold text-[#0F1014]">Teléfonos</h3>
            <div className="space-y-2 text-xs">
              {activePhones.length > 0 ? (
                activePhones.map((ph) => (
                  <div key={ph.id}>
                    <div className="text-[11px] text-gray-500">{ph.label}</div>
                    <a
                      href={`tel:${ph.number.replace(/[^+\d]/g, '')}`}
                      className="font-bold text-[#0F1014] hover:text-[#F6710C] transition-colors"
                    >
                      {ph.number}
                    </a>
                  </div>
                ))
              ) : (
                <div className="font-bold text-[#0F1014]">{settings.contactPhone}</div>
              )}
            </div>
          </div>

          {/* Correos */}
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F1014] text-white flex items-center justify-center">
              <Mail className="w-5 h-5 text-[#F6710C]" />
            </div>
            <h3 className="text-sm font-bold text-[#0F1014]">Correos Electrónicos</h3>
            <div className="space-y-2 text-xs">
              {activeEmails.length > 0 ? (
                activeEmails.map((em) => (
                  <div key={em.id}>
                    <div className="text-[11px] text-gray-500">{em.label}</div>
                    <a
                      href={`mailto:${em.email}`}
                      className="font-bold text-[#0F1014] hover:text-[#F6710C] break-all transition-colors"
                    >
                      {em.email}
                    </a>
                  </div>
                ))
              ) : (
                <div className="font-bold text-[#0F1014] break-all">{settings.contactEmail}</div>
              )}
            </div>
          </div>

          {/* Oficinas y Horarios */}
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F1014] text-white flex items-center justify-center">
              <MapPin className="w-5 h-5 text-[#F6710C]" />
            </div>
            <h3 className="text-sm font-bold text-[#0F1014]">Oficinas y Horarios</h3>
            <p className="text-xs text-gray-700 leading-relaxed">{settings.officeAddress}</p>
            {settings.officeHours && (
              <div className="flex items-start gap-1.5 text-[11px] text-gray-500 pt-1">
                <Clock className="w-3.5 h-3.5 text-[#F6710C] shrink-0 mt-0.5" />
                <span>{settings.officeHours}</span>
              </div>
            )}
          </div>

          {/* Redes, Links y WhatsApp */}
          <div className="bg-[#0F1014] text-white rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 text-[#F6710C] flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold">Redes y Enlaces</h3>

              {activeSocials.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeSocials.map((soc) => (
                    <a
                      key={soc.id}
                      href={sanitizeUrl(soc.url, '#')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#F6710C] text-[11px] font-semibold transition-colors"
                    >
                      {soc.label}
                    </a>
                  ))}
                </div>
              )}

              {activeLinks.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {activeLinks.map((lk) => (
                    <a
                      key={lk.id}
                      href={sanitizeUrl(lk.url, '#')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-[#F6710C] transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{lk.label}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Escribir por WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
