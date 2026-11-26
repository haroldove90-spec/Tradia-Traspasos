import React from 'react';
import { FileSearch, ShieldCheck, Key, CheckCircle2, Lock, Scale, Building2 } from 'lucide-react';
import { SiteSettings } from '../types/traspaso';

interface HowItWorksSectionProps {
  settings: SiteSettings;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({ settings }) => {
  const icons = [FileSearch, Lock, Building2, Key];
  const visibleSteps = settings.howItWorksSteps.filter((st) => st.active !== false);
  const showBanner = settings.sectionVisibility?.showHowItWorksBanner !== false;

  return (
    <section id="how-it-works" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F6710C] tracking-wide mb-2">
            <ShieldCheck className="w-4 h-4" />
            {settings.howItWorksBadge}
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F1014] tracking-tight text-balance">
            {settings.howItWorksTitle}
          </h2>
          <p className="mt-3 text-sm text-gray-600 leading-relaxed">
            {settings.howItWorksSubtitle}
          </p>
        </div>

        {visibleSteps.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleSteps.map((st, i) => {
              const Icon = icons[i % icons.length];
              return (
                <div
                  key={i}
                  className="bg-gray-50 border border-gray-200 rounded-2xl p-6 flex flex-col justify-between hover:border-[#F6710C]/60 hover:shadow-lg transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-black font-mono text-[#F6710C]">
                        {st.num}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-[#0F1014] group-hover:bg-[#0F1014] group-hover:text-white transition-colors shadow-xs">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-[#0F1014] mb-2 leading-snug">
                      {st.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">{st.desc}</p>
                  </div>

                  <div className="mt-6 pt-3 border-t border-gray-200/60 flex items-center gap-1.5 text-[11px] text-emerald-800 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Protección para ambas partes</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {showBanner && (
          <div className="mt-12 bg-[#0F1014] rounded-2xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#F6710C] flex items-center justify-center text-white shrink-0 shadow-md">
                <Scale className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base sm:text-lg font-bold">
                  {settings.howItWorksBannerTitle}
                </h4>
                <p className="text-xs text-gray-300 mt-0.5">
                  {settings.howItWorksBannerDesc}
                </p>
              </div>
            </div>
            <div className="text-xs font-semibold text-gray-300 shrink-0">
              Auditoría personalizada · <span className="text-[#F6710C] font-bold">Disponible en México</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
