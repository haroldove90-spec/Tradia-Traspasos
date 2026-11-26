import React from 'react';
import { Search, PlusCircle, ArrowRight } from 'lucide-react';
import { SiteSettings } from '../types/traspaso';

interface DualCTASectionProps {
  settings: SiteSettings;
  onExploreCatalog: () => void;
  onOpenPublish: () => void;
}

export const DualCTASection: React.FC<DualCTASectionProps> = ({
  settings,
  onExploreCatalog,
  onOpenPublish,
}) => {
  const cta = settings.dualCta;
  const showBuyer = settings.sectionVisibility?.showBuyerCard !== false;
  const showSeller = settings.sectionVisibility?.showSellerCard !== false;

  if (!showBuyer && !showSeller) return null;

  return (
    <section className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 ${
            showBuyer && showSeller ? 'md:grid-cols-2' : 'md:grid-cols-1 max-w-3xl mx-auto'
          } gap-6`}
        >
          {/* Card 1: Busco Negocio */}
          {showBuyer && (
            <div className="bg-[#0F1014] text-white rounded-3xl p-8 sm:p-10 flex flex-col justify-between shadow-xl">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F6710C] mb-3">
                  <Search className="w-3.5 h-3.5" />
                  {cta.buyerBadge}
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance">
                  {cta.buyerTitle}
                </h3>
                <p className="mt-3 text-xs sm:text-sm text-gray-300 leading-relaxed">
                  {cta.buyerDesc}
                </p>

                <ul className="mt-6 space-y-2 text-xs text-gray-300">
                  {cta.buyerBullets.map((b, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="text-[#F6710C] font-bold">✓</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <button
                  onClick={onExploreCatalog}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#F6710C] hover:bg-[#e06206] text-white text-xs font-bold rounded-xl shadow-lg transition-all active:scale-[0.98]"
                >
                  {cta.buyerButton}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Card 2: Quiero Traspasar mi Negocio */}
          {showSeller && (
            <div className="bg-gray-50 border border-gray-200 text-[#0F1014] rounded-3xl p-8 sm:p-10 flex flex-col justify-between shadow-sm">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F6710C] mb-3">
                  <PlusCircle className="w-3.5 h-3.5" />
                  {cta.sellerBadge}
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance">
                  {cta.sellerTitle}
                </h3>
                <p className="mt-3 text-xs sm:text-sm text-gray-700 leading-relaxed">
                  {cta.sellerDesc}
                </p>

                <ul className="mt-6 space-y-2 text-xs text-gray-700">
                  {cta.sellerBullets.map((b, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="text-[#F6710C] font-bold">✓</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={onOpenPublish}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-xl shadow-lg transition-all active:scale-[0.98]"
                >
                  {cta.sellerButton}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
