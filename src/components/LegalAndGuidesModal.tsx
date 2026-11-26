import React, { useState } from 'react';
import { X, ChevronDown, ChevronUp, Scale } from 'lucide-react';
import { FaqItem, GuideItem, SiteSettings } from '../types/traspaso';

interface LegalAndGuidesModalProps {
  onClose: () => void;
  defaultTab?: 'faq' | 'guias' | 'privacidad' | 'terminos';
  settings: SiteSettings;
  faqs: FaqItem[];
  guides: GuideItem[];
}

export const LegalAndGuidesModal: React.FC<LegalAndGuidesModalProps> = ({
  onClose,
  defaultTab = 'faq',
  settings,
  faqs,
  guides,
}) => {
  const [activeTab, setActiveTab] = useState<'faq' | 'guias' | 'privacidad' | 'terminos'>(defaultTab);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [openGuideId, setOpenGuideId] = useState<string | null>(null);

  const activeFaqs = faqs.filter((f) => f.active);
  const activeGuides = guides.filter((g) => g.active);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs overflow-y-auto flex justify-center p-2 sm:p-4 md:p-6">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-auto border border-gray-100 flex flex-col max-h-[92vh]">
        <div className="bg-[#0F1014] text-white px-6 py-4 flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#F6710C]" />
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                Centro de Asesoría, Legal y Cumplimiento
              </h2>
              <p className="text-xs text-gray-400">
                Información transparente para operaciones comerciales en México
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-gray-50 border-b border-gray-200 px-6 py-2.5 flex items-center gap-2 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('faq')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'faq' ? 'bg-[#0F1014] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Preguntas Frecuentes (FAQ)
          </button>
          <button
            onClick={() => setActiveTab('guias')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'guias' ? 'bg-[#0F1014] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Guías y Blog de Traspasos
          </button>
          <button
            onClick={() => setActiveTab('privacidad')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'privacidad' ? 'bg-[#0F1014] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Aviso de Privacidad (LFPDPPP)
          </button>
          <button
            onClick={() => setActiveTab('terminos')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'terminos' ? 'bg-[#0F1014] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Términos y Deslinde
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          {activeTab === 'faq' && (
            <div className="space-y-3">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-[#0F1014]">
                  Preguntas Frecuentes sobre Compra y Venta de Negocios
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Respuestas claras para compradores y propietarios interesados en traspasar.
                </p>
              </div>

              {activeFaqs.map((faq, i) => {
                const isOpen = openFaq === i;
                return (
                  <div key={faq.id} className="border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="w-full p-4 text-left flex items-center justify-between gap-3 bg-gray-50/70 hover:bg-gray-100/70 text-xs sm:text-sm font-bold text-gray-900"
                    >
                      <span>{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#F6710C] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="p-4 bg-white text-xs text-gray-600 leading-relaxed border-t border-gray-100 whitespace-pre-line">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'guias' && (
            <div className="space-y-4">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-[#0F1014]">
                  Guías de Asesoría Legal y Financiera
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Artículos redactados por especialistas en valuación y traspasos comerciales en México.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {activeGuides.map((g) => {
                  const isExpanded = openGuideId === g.id;
                  return (
                    <div
                      key={g.id}
                      className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 hover:border-[#F6710C] transition-all"
                    >
                      <div className="flex items-center gap-2 text-[11px] text-gray-500 mb-1">
                        <span className="font-bold text-[#F6710C]">{g.category}</span>
                        <span>·</span>
                        <span>{g.readTime}</span>
                      </div>
                      <h4 className="text-sm font-bold text-[#0F1014]">{g.title}</h4>
                      <p className="text-xs text-gray-600 mt-1 leading-relaxed">{g.summary}</p>
                      {isExpanded && g.content && (
                        <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-700 leading-relaxed whitespace-pre-line bg-white p-3.5 rounded-lg">
                          {g.content}
                        </div>
                      )}
                      <button
                        onClick={() => setOpenGuideId(isExpanded ? null : g.id)}
                        className="mt-3 text-xs font-bold text-[#0F1014] hover:text-[#F6710C]"
                      >
                        {isExpanded ? 'Ocultar guía ↑' : 'Leer guía completa →'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'privacidad' && (
            <div className="text-xs text-gray-700 space-y-3 leading-relaxed">
              <h3 className="text-base font-bold text-[#0F1014] mb-2">
                Aviso de Privacidad Integral (Cumplimiento LFPDPPP - México)
              </h3>
              <div className="whitespace-pre-line">{settings.privacyPolicy}</div>
            </div>
          )}

          {activeTab === 'terminos' && (
            <div className="text-xs text-gray-700 space-y-3 leading-relaxed">
              <h3 className="text-base font-bold text-[#0F1014] mb-2">
                Términos, Condiciones de Uso y Deslinde de Responsabilidad Operativa
              </h3>
              <div className="whitespace-pre-line">{settings.termsOfService}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
