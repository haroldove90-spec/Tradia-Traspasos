import React, { useState } from 'react';
import { Search, MapPin, Building2, CheckCircle2, ShieldCheck } from 'lucide-react';
import { MEXICAN_STATES } from '../data/mockTraspasos';
import { CategoryItem, SiteSettings } from '../types/traspaso';

interface HeroSectionProps {
  settings: SiteSettings;
  categories: CategoryItem[];
  listingCountsByCategory: Record<string, number>;
  onSearch: (params: { keyword: string; category: string; state: string }) => void;
  onSelectCategory: (categoryId: string) => void;
  selectedCategory: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  categories,
  listingCountsByCategory,
  onSearch,
  onSelectCategory,
  selectedCategory,
}) => {
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [state, setState] = useState('');

  const activeCategories = categories.filter((c) => c.active);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ keyword, category, state });
  };

  return (
    <div className="relative bg-[#0F1014] text-white overflow-hidden">
      {/* Background with dynamic CMS photography and darkening scrim */}
      <div className="absolute inset-0 z-0">
        <img
          src={settings.heroImageUrl}
          alt={settings.brandName}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity filter contrast-125"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1014] via-[#0F1014]/80 to-[#0F1014]/60" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 md:pt-20 md:pb-24">
        {/* Editorial Trust Kicker */}
        <div className="flex items-center gap-2 text-xs text-gray-300 mb-4 flex-wrap">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#F6710C] tracking-wide">
            <ShieldCheck className="w-4 h-4" />
            {settings.heroBadge}
          </span>
          {settings.heroSubBadge && (
            <>
              <span aria-hidden="true" className="text-gray-500">·</span>
              <span className="text-gray-400">{settings.heroSubBadge}</span>
            </>
          )}
        </div>

        {/* Hero Main Heading & Subtitle */}
        <div className="max-w-3xl mb-8">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15] text-balance">
            {settings.heroTitleLine1} <br />
            <span className="text-[#F6710C]">{settings.heroTitleHighlight}</span>{' '}
            {settings.heroTitleLine2}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-300 leading-relaxed max-w-2xl">
            {settings.heroSubtitle}
          </p>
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
                className="w-full flex items-center justify-center gap-2 bg-[#F6710C] hover:bg-[#e06206] active:scale-[0.98] text-white font-semibold py-3 px-4 rounded-xl shadow-md transition-all text-sm whitespace-nowrap"
              >
                <Search className="w-4 h-4" />
                Buscar
              </button>
            </div>
          </form>
        </div>

        {/* Quick Access Popular Giros */}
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

        {/* Micro Trust Strip below Search */}
        <div className="mt-10 pt-6 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-gray-300">
          {settings.heroTrustPoints.map((pt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#F6710C] shrink-0" />
              <span>{pt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
