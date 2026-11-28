import React, { useState, useEffect } from 'react';
import { ShieldCheck, MapPin, Phone, Mail, Calculator, ExternalLink } from 'lucide-react';
import { CategoryItem, SiteSettings } from '../types/traspaso';
import { sanitizeUrl } from '../lib/supabase';

interface FooterProps {
  settings: SiteSettings;
  categories: CategoryItem[];
  onNavigate: (view: string) => void;
  onOpenLegal: (tab: 'faq' | 'guias' | 'privacidad' | 'terminos') => void;
  onOpenValuation: () => void;
  onSelectCategory: (cat: string) => void;
  onOpenFormTab?: (tab: 'clasificado' | 'buscador' | 'traspaso') => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  categories,
  onNavigate,
  onOpenLegal,
  onOpenValuation,
  onSelectCategory,
  onOpenFormTab,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [settings.logoUrl]);

  const activeCategories = categories.filter((c) => c.active).slice(0, 6);
  const activePhones = (settings.contactPhones || []).filter((p) => p.active && p.number.trim());
  const activeEmails = (settings.contactEmails || []).filter((e) => e.active && e.email.trim());
  const activeSocials = (settings.socialLinks || []).filter((s) => s.active && s.url.trim());
  const activeLinks = (settings.contactLinks || []).filter((l) => l.active && l.url.trim());

  return (
    <footer
      className="text-white border-t border-white/10 pt-16 pb-12"
      style={{ backgroundColor: settings.primaryColor || '#0F1014' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-white/10">
          {/* Col 1: Brand & Contact */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              {!imgError && settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.brandName}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-10 w-auto object-contain max-w-[190px]"
                />
              ) : (
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded flex items-center justify-center font-bold text-white text-base"
                    style={{ backgroundColor: settings.accentColor || '#F6710C' }}
                  >
                    {settings.brandName.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-lg font-bold tracking-tight text-white">
                    {settings.brandName}
                  </span>
                </div>
              )}
            </div>

            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              {settings.footerBio}
            </p>

            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <ShieldCheck className="w-4 h-4 text-[#F6710C]" />
              <span>Procesos auditados y contratos tipo notariados</span>
            </div>

            <div className="pt-2 text-xs text-gray-400 space-y-1.5">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#F6710C] shrink-0" />
                <span>{settings.officeAddress}</span>
              </div>
              {activePhones.length > 0 ? (
                activePhones.map((ph) => (
                  <div key={ph.id} className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#F6710C] shrink-0" />
                    <span>
                      {ph.label}: {ph.number}
                    </span>
                  </div>
                ))
              ) : (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#F6710C] shrink-0" />
                  <span>Atención: {settings.contactPhone}</span>
                </div>
              )}

              {activeEmails.length > 0 ? (
                activeEmails.map((em) => (
                  <div key={em.id} className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#F6710C] shrink-0" />
                    <span>{em.email}</span>
                  </div>
                ))
              ) : (
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#F6710C] shrink-0" />
                  <span>{settings.contactEmail}</span>
                </div>
              )}
            </div>

            {activeSocials.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {activeSocials.map((soc) => (
                  <a
                    key={soc.id}
                    href={sanitizeUrl(soc.url, '#')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#F6710C] text-[11px] font-semibold text-gray-200 hover:text-white transition-colors"
                  >
                    {soc.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Col 2: Giros Populares */}
          <div>
            <h4 className="text-xs font-bold tracking-wide text-[#F6710C] mb-3">
              Giros Comerciales
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              {activeCategories.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => {
                      onSelectCategory(c.id);
                      onNavigate('catalog');
                    }}
                    className="hover:text-[#F6710C] transition-colors text-left"
                  >
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Principales Estados & Enlaces */}
          <div>
            <h4 className="text-xs font-bold tracking-wide text-[#F6710C] mb-3">
              Traspasos por Estado
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-[#F6710C] transition-colors">
                  Ciudad de México (CDMX)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-[#F6710C] transition-colors">
                  Jalisco (Guadalajara / Zapopan)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-[#F6710C] transition-colors">
                  Nuevo León (Monterrey / San Pedro)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-[#F6710C] transition-colors">
                  Querétaro (Juriquilla / Centro)
                </button>
              </li>
              {activeLinks.map((lk) => (
                <li key={lk.id}>
                  <a
                    href={sanitizeUrl(lk.url, '#')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F6710C] transition-colors inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3 text-[#F6710C]" />
                    {lk.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Recursos & Legal */}
          <div>
            <h4 className="text-xs font-bold tracking-wide text-[#F6710C] mb-3">
              Recursos & Legal
            </h4>
            <ul className="space-y-2 text-xs text-gray-300">
              {settings.formsConfig?.enabled !== false && onOpenFormTab && (
                <>
                  <li>
                    <button
                      onClick={() => onOpenFormTab('clasificado')}
                      className="hover:text-[#F6710C] transition-colors"
                    >
                      Publicar Clasificado
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onOpenFormTab('buscador')}
                      className="hover:text-[#F6710C] transition-colors"
                    >
                      Buscador de Negocios (${settings.formsConfig?.buscadorServicePriceMxn ?? 350})
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => onOpenFormTab('traspaso')}
                      className="hover:text-[#F6710C] transition-colors"
                    >
                      Formulario de Traspaso
                    </button>
                  </li>
                </>
              )}
              <li>
                <button onClick={onOpenValuation} className="hover:text-[#F6710C] transition-colors flex items-center gap-1">
                  <Calculator className="w-3.5 h-3.5 text-[#F6710C]" />
                  Calculadora de Valuación
                </button>
              </li>
              <li>
                <button onClick={() => onOpenLegal('faq')} className="hover:text-[#F6710C] transition-colors">
                  Preguntas Frecuentes (FAQ)
                </button>
              </li>
              <li>
                <button onClick={() => onOpenLegal('guias')} className="hover:text-[#F6710C] transition-colors">
                  Guías de Traspaso y Contratos
                </button>
              </li>
              <li>
                <button onClick={() => onOpenLegal('privacidad')} className="hover:text-[#F6710C] transition-colors">
                  Aviso de Privacidad (LFPDPPP)
                </button>
              </li>
              <li>
                <button onClick={() => onOpenLegal('terminos')} className="hover:text-[#F6710C] transition-colors">
                  Términos y Deslinde Legal
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-[#F6710C] transition-colors">
                  Panel Administrador / CMS
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-gray-500">
          <div>
            © {new Date().getFullYear()} {settings.brandName}. Todos los derechos reservados.
          </div>
          <div className="text-center md:text-right max-w-xl text-gray-400">
            {settings.footerDisclaimer}
          </div>
        </div>
      </div>
    </footer>
  );
};
