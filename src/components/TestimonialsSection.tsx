import React from 'react';
import { CheckCircle, Quote } from 'lucide-react';
import { SiteSettings, TestimonialItem } from '../types/traspaso';

interface TestimonialsSectionProps {
  settings: SiteSettings;
  testimonials: TestimonialItem[];
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  settings,
  testimonials,
}) => {
  const showMetrics = settings.sectionVisibility?.showMetrics !== false;
  const showTestimonials = settings.sectionVisibility?.showTestimonials !== false;
  const activeMetrics = settings.platformMetrics.filter((m) => m.active !== false);
  const activeTestimonials = testimonials.filter((t) => t.active);

  if (!showMetrics && !showTestimonials) return null;

  return (
    <section className="py-16 bg-gray-50 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Quantitative Rigor Metrics Strip */}
        {showMetrics && activeMetrics.length > 0 && (
          <div className="bg-[#0F1014] text-white rounded-3xl p-8 sm:p-10 mb-16 shadow-xl">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
              {activeMetrics.map((m, i) => (
                <div key={i} className="p-3">
                  <div className="text-3xl sm:text-4xl font-black font-mono tabular-nums text-[#F6710C] tracking-tight">
                    {m.value}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-white mt-1">{m.label}</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">{m.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Testimonials */}
        {showTestimonials && activeTestimonials.length > 0 && (
          <>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-extrabold tracking-wide text-[#F6710C]">
                Casos de Éxito y Respaldo Comercial
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F1014] tracking-tight mt-1 text-balance">
                Respaldado por Emprendedores y Brokers en México
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 mt-2">
                Historias reales de cesión y adquisición de negocios en marcha.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {activeTestimonials.map((t) => (
                <div
                  key={t.id}
                  className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    <Quote className="w-8 h-8 text-[#F6710C]/40 mb-3" />
                    <p className="text-xs sm:text-sm text-gray-700 leading-relaxed italic mb-4">
                      "{t.quote}"
                    </p>
                  </div>

                  <div className="pt-4 border-t border-gray-100">
                    {t.outcome && (
                      <div className="text-xs font-bold text-emerald-700 flex items-center gap-1 mb-2">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{t.outcome}</span>
                      </div>
                    )}
                    <div className="font-bold text-xs text-[#0F1014]">{t.name}</div>
                    <div className="text-[11px] text-gray-500">{t.role}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">{t.city}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
