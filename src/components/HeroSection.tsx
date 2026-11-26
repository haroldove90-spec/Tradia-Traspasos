import React, { useState, useEffect } from 'react';
import {
  Search,
  MapPin,
  Building2,
  CheckCircle2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import { MEXICAN_STATES } from '../data/mockTraspasos';
import { CategoryItem, HeroSlide, SiteSettings } from '../types/traspaso';

interface HeroSectionProps {
  settings: SiteSettings;
  categories: CategoryItem[];
  listingCountsByCategory: Record<string, number>;
  onSearch: (params: { keyword: string; category: string; state: string }) => void;
  onSelectCategory: (categoryId: string) => void;
  selectedCategory: string;
  onSlideAction?: (action: HeroSlide['buttonAction']) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  categories,
  listingCountsByCategory,
  onSearch,
  onSelectCategory,
  selectedCategory,
  onSlideAction,
}) => {
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [state, setState] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);

  const activeCategories = categories.filter((c) => c.active);
  const activeSlides = (settings.heroSlides || []).filter((s) => s.active);
  const useSlider = settings.heroUseSlider && activeSlides.length > 0;
  const currentSlide = useSlider ? activeSlides[slideIdx % activeSlides.length] : null;

  useEffect(() => {
    if (!useSlider || activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % activeSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [useSlider, activeSlides.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ keyword, category, state });
  };

  const bgImage = currentSlide?.imageUrl || settings.heroImageUrl;
  const showQuickCategories = settings.sectionVisibility?.showQuickCategories !== false;

  return (
    <div
      className="relative text-white overflow-hidden"
      style={{ backgroundColor: settings.primaryColor || '#0F1014' }}
    >
      {/* Background with dynamic CMS photography / slider and darkening scrim */}
      <div className="absolute inset-0 z-0">
        <img
          src={bgImage}
          alt={currentSlide?.title || settings.brandName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-35 transition-opacity duration-700"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, ${settings.primaryColor || '#0F1014'}, ${settings.primaryColor || '#0F1014'}cc, ${settings.primaryColor || '#0F1014'}99)`,
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 md:pt-20 md:pb-24">
        {/* Editorial Trust Kicker + Slider Controls */}
        <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-gray-300 flex-wrap">
            <span
              className="inline-flex items-center gap-1.5 font-semibold tracking-wide"
              style={{ color: settings.accentColor || '#F6710C' }}
            >
              <ShieldCheck className="w-4 h-4" />
              {currentSlide?.badge || settings.heroBadge}
            </span>
            {settings.heroSubBadge && (
              <>
                <span aria-hidden="true" className="text-gray-500">·</span>
                <span className="text-gray-400">{settings.heroSubBadge}</span>
              </>
            )}
          </div>

          {useSlider && activeSlides.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + activeSlides.length) % activeSlides.length)
                }
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Diapositiva anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {activeSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Ir a diapositiva ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === slideIdx % activeSlides.length
                        ? 'w-6 bg-[#F6710C]'
                        : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev + 1) % activeSlides.length)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Siguiente diapositiva"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Hero Main Heading & Subtitle */}
        <div className="max-w-3xl mb-8">
          {currentSlide ? (
            <>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15] text-balance">
                {currentSlide.title}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-gray-300 leading-relaxed max-w-2xl">
                {currentSlide.subtitle}
              </p>
              {currentSlide.buttonText && onSlideAction && (
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => onSlideAction(currentSlide.buttonAction)}
                    style={{ backgroundColor: settings.accentColor || '#F6710C' }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg hover:opacity-90 transition-all"
                  >
                    <span>{currentSlide.buttonText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15] text-balance">
                {settings.heroTitleLine1} <br />
                <span style={{ color: settings.accentColor || '#F6710C' }}>
                  {settings.heroTitleHighlight}
                </span>{' '}
                {settings.heroTitleLine2}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-gray-300 leading-relaxed max-w-2xl">
                {settings.heroSubtitle}
              </p>
            </>
          )}
        </div>

        {/* Main Search Bar Form */}
        <div className="bg-white rounded-2xl p-3 sm:p-4 shadow-2xl max-w-5xl border border-gray-100 text-[#0F1014]">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-4 relative flex items-center border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[#F6710C] transition-all bg-gray-50/50">
              <Search className="w-5 h-5 text-gray-400 shrink-0 mr-2" />
              <input
                type="text"
                placeholder="Ej. Cafetería, taller, Polanco..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full bg-transparent text-sm text-[#0F1014] placeholder-gray-400 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3 relative flex items-center border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[#F6710C] transition-all bg-gray-50/50">
              <Building2 className="w-5 h-5 text-gray-400 shrink-0 mr-2" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-transparent text-sm text-[#0F1014] focus:outline-none cursor-pointer"
              >
                <option value="">Todos los Giros</option>
                {activeCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 relative flex items-center border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[#F6710C] transition-all bg-gray-50/50">
              <MapPin className="w-5 h-5 text-gray-400 shrink-0 mr-2" />
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full bg-transparent text-sm text-[#0F1014] focus:outline-none cursor-pointer"
              >
                <option value="">Toda la República Mexicana</option>
                {MEXICAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                style={{ backgroundColor: settings.accentColor || '#F6710C' }}
                className="w-full flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] text-white font-semibold py-3 px-4 rounded-xl shadow-md transition-all text-sm whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                Buscar
              </button>
            </div>
          </form>
        </div>

        {/* Quick Access Popular Giros */}
        {showQuickCategories && (
          <div className="mt-8">
            <div className="text-xs font-semibold text-gray-400 mb-3">
              Giros Populares con Alta Demanda:
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onSelectCategory('all')}
                className={`text-xs font-medium px-3.5 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                  selectedCategory === 'all'
                    ? 'bg-[#F6710C] text-white shadow-sm font-semibold'
                    : 'bg-white/10 hover:bg-white/20 text-gray-200 border border-white/5'
                }`}
              >
                Todos los giros
              </button>
              {activeCategories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                const count = listingCountsByCategory[cat.id] || 0;
                return (
                  <button
                    key={cat.id}
                    onClick={() => onSelectCategory(cat.id)}
                    className={`text-xs font-medium px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#F6710C] text-white shadow-sm font-semibold'
                        : 'bg-white/10 hover:bg-white/20 text-gray-200 border border-white/5'
                    }`}
                  >
                    <span>{cat.label}</span>
                    {count > 0 && (
                      <span className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-gray-400'}`}>
                        ({count})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Micro Trust Strip below Search */}
        {settings.heroTrustPoints.length > 0 && (
          <div className="mt-10 pt-6 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-gray-300">
            {settings.heroTrustPoints.map((pt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <CheckCircle2
                  className="w-4 h-4 shrink-0"
                  style={{ color: settings.accentColor || '#F6710C' }}
                />
                <span>{pt}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
