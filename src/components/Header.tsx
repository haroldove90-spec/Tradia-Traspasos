import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  Search,
  Calculator,
  Menu,
  X,
  ShieldCheck,
  SlidersHorizontal,
  LogIn,
  LogOut,
  UserCheck,
  ClipboardList,
} from 'lucide-react';
import { SiteSettings, UserProfile } from '../types/traspaso';

interface HeaderProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenPublish: () => void;
  onOpenValuation: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  currentUser: UserProfile | null;
  favoritesCount: number;
  settings: SiteSettings;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  onOpenPublish,
  onOpenValuation,
  onOpenAuth,
  onSignOut,
  currentUser,
  favoritesCount,
  settings,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [settings.logoUrl]);

  return (
    <header
      className="sticky top-0 z-50 text-white border-b border-white/10 shadow-lg"
      style={{ backgroundColor: settings.primaryColor || '#0F1014' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo & Brand Zone */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                onNavigate('home');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F6710C]"
              aria-label={`Ir al inicio de ${settings.brandName}`}
            >
              {!imgError && settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.brandName}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-10 md:h-12 w-auto object-contain max-w-[190px]"
                />
              ) : (
                <div className="flex items-center gap-2">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white text-xl shadow-md"
                    style={{ backgroundColor: settings.accentColor || '#F6710C' }}
                  >
                    {settings.brandName.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xl font-bold tracking-tight text-white whitespace-nowrap">
                    {settings.brandName}
                  </span>
                </div>
              )}
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <button
              onClick={() => onNavigate('home')}
              className={`transition-colors whitespace-nowrap shrink-0 hover:text-[#F6710C] ${
                currentView === 'home' ? 'text-[#F6710C] font-semibold' : 'text-gray-200'
              }`}
            >
              Inicio
            </button>
            <button
              onClick={() => onNavigate('catalog')}
              className={`flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 hover:text-[#F6710C] ${
                currentView === 'catalog' ? 'text-[#F6710C] font-semibold' : 'text-gray-200'
              }`}
            >
              <Search className="w-4 h-4 text-gray-400" />
              Catálogo
            </button>
            <button
              onClick={() => onNavigate('how_it_works')}
              className={`flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 hover:text-[#F6710C] ${
                currentView === 'how_it_works' ? 'text-[#F6710C] font-semibold' : 'text-gray-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-gray-400" />
              Proceso Seguro
            </button>
            {settings.formsConfig?.enabled !== false && (
              <button
                onClick={() => onNavigate('forms')}
                className={`flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 hover:text-[#F6710C] ${
                  currentView === 'forms' ? 'text-[#F6710C] font-semibold' : 'text-gray-200'
                }`}
              >
                <ClipboardList className="w-4 h-4 text-[#F6710C]" />
                Formularios
              </button>
            )}
            <button
              onClick={onOpenValuation}
              className="flex items-center gap-1.5 text-gray-200 hover:text-[#F6710C] transition-colors whitespace-nowrap shrink-0"
            >
              <Calculator className="w-4 h-4 text-[#F6710C]" />
              Valuar Negocio
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className={`flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 hover:text-[#F6710C] ${
                currentView === 'dashboard' ? 'text-[#F6710C] font-semibold' : 'text-gray-200'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 text-gray-400" />
              {currentUser?.role === 'admin' ? 'Admin CMS' : 'Mi Panel'}
              {favoritesCount > 0 && currentUser?.role !== 'admin' && (
                <span className="text-xs text-[#F6710C] font-bold">({favoritesCount})</span>
              )}
            </button>
          </nav>

          {/* Action Zone: Auth + Primary CTA */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs text-gray-200 transition-colors whitespace-nowrap"
                  title={`${currentUser.fullName || currentUser.username || currentUser.email} (${currentUser.role})`}
                >
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.fullName || 'Perfil'}
                      className="w-6 h-6 rounded-full object-cover border border-white/20"
                    />
                  ) : (
                    <UserCheck className="w-4 h-4 text-[#F6710C]" />
                  )}
                  <span className="font-semibold max-w-[100px] truncate">
                    {currentUser.username || currentUser.fullName || currentUser.role}
                  </span>
                </button>
                <button
                  onClick={onSignOut}
                  className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-gray-200 transition-colors whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 text-[#F6710C]" />
                Acceder
              </button>
            )}

            <button
              onClick={onOpenPublish}
              style={{ backgroundColor: settings.accentColor || '#F6710C' }}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white hover:opacity-90 active:scale-[0.98] rounded-lg shadow-md transition-all whitespace-nowrap shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              Publicar Traspaso
            </button>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={onOpenPublish}
              style={{ backgroundColor: settings.accentColor || '#F6710C' }}
              className="px-3 py-1.5 text-xs font-semibold text-white rounded-lg whitespace-nowrap"
            >
              Publicar
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 focus:outline-none"
              aria-label="Menú principal"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#18191f] border-b border-white/10 px-4 pt-3 pb-6 space-y-3">
          <div className="space-y-1">
            <button
              onClick={() => {
                onNavigate('home');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-gray-200 hover:bg-white/10 hover:text-[#F6710C]"
            >
              Inicio
            </button>
            <button
              onClick={() => {
                onNavigate('catalog');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-gray-200 hover:bg-white/10 hover:text-[#F6710C]"
            >
              Catálogo de Traspasos
            </button>
            <button
              onClick={() => {
                onNavigate('how_it_works');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-gray-200 hover:bg-white/10 hover:text-[#F6710C]"
            >
              Cómo Funciona el Traspaso Seguro
            </button>
            {settings.formsConfig?.enabled !== false && (
              <button
                onClick={() => {
                  onNavigate('forms');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-gray-200 hover:bg-white/10 hover:text-[#F6710C]"
              >
                Formularios (Clasificados, Buscador y Traspaso)
              </button>
            )}
            <button
              onClick={() => {
                onOpenValuation();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-gray-200 hover:bg-white/10 hover:text-[#F6710C]"
            >
              Calculadora de Valuación
            </button>
            <button
              onClick={() => {
                onNavigate('dashboard');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-gray-200 hover:bg-white/10 hover:text-[#F6710C]"
            >
              {currentUser?.role === 'admin' ? 'Panel Admin CMS & Perfil' : 'Mi Panel & Perfil'}
            </button>
            <button
              onClick={() => {
                onNavigate('legal');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-gray-400 hover:bg-white/10 hover:text-white"
            >
              Guías, FAQ y Legal (LFPDPPP)
            </button>
          </div>

          <div className="pt-3 border-t border-white/10">
            {currentUser ? (
              <div className="flex items-center justify-between px-3">
                <div className="flex items-center gap-2.5 text-xs text-gray-300">
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.fullName}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : null}
                  <div>
                    <div className="font-bold text-white">
                      {currentUser.fullName || currentUser.username || currentUser.role}
                    </div>
                    <div className="text-[11px] text-gray-400 capitalize">{currentUser.role}</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    onSignOut();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-1.5 bg-white/10 text-xs font-bold rounded-lg text-gray-200"
                >
                  Salir
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  onOpenAuth();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 bg-white/10 text-white text-xs font-bold rounded-lg"
              >
                Iniciar Sesión / Acceso Admin
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
