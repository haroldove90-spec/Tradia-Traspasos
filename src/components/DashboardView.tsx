import React, { useState, useMemo } from 'react';
import {
  Heart,
  MessageSquare,
  Building,
  CheckCircle2,
  ShieldCheck,
  Users,
  PlusCircle,
  Download,
  Edit3,
  Trash2,
  Copy,
  Globe,
  Sliders,
  BarChart3,
  Zap,
  Lock,
  Search,
  Database,
  LogIn,
  MessageCircle,
  Calculator,
  Save,
  Plus,
  AlertTriangle,
  UserCircle,
  ClipboardList,
} from 'lucide-react';
import {
  BuyerLeadMessage,
  CategoryItem,
  FaqItem,
  FormSubmissionItem,
  FormSubmissionStatus,
  FormSubmissionType,
  GuideItem,
  LeadStatus,
  ListingStatus,
  PublishPlan,
  SiteSettings,
  TestimonialItem,
  TraspasoListing,
  UserProfile,
  UserRole,
  ValuationMultiplier,
} from '../types/traspaso';
import { exportToCsv } from '../lib/supabase';
import { AdminCmsEditor } from './AdminCmsEditor';
import { AdminListingEditorModal } from './AdminListingEditorModal';
import { UserProfilePanel } from './UserProfilePanel';

interface DashboardViewProps {
  currentUser: UserProfile | null;
  dbConnected: boolean;
  schemaMissing: boolean;
  permissionsMissing?: boolean;
  listings: TraspasoListing[];
  categories: CategoryItem[];
  settings: SiteSettings;
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  guides: GuideItem[];
  plans: PublishPlan[];
  valuationMultipliers: ValuationMultiplier[];
  favorites: string[];
  leads: BuyerLeadMessage[];
  formSubmissions: FormSubmissionItem[];
  allUsers: UserProfile[];
  onOpenAuth: () => void;
  onSelectListing: (listing: TraspasoListing) => void;
  onOpenPublish: () => void;
  onToggleFavorite: (id: string) => void;
  onSaveListing: (listing: TraspasoListing) => Promise<void>;
  onDeleteListing: (id: string) => Promise<void>;
  onPatchListing: (id: string, fields: Record<string, unknown>, localPatch: Partial<TraspasoListing>) => Promise<void>;
  onSaveSettings: (updated: SiteSettings) => Promise<void>;
  onSaveCategory: (cat: CategoryItem) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  onSaveTestimonial: (item: Omit<TestimonialItem, 'id'> & { id?: string }) => Promise<void>;
  onDeleteTestimonial: (id: string) => Promise<void>;
  onSaveFaq: (item: Omit<FaqItem, 'id'> & { id?: string }) => Promise<void>;
  onDeleteFaq: (id: string) => Promise<void>;
  onSaveGuide: (item: Omit<GuideItem, 'id'> & { id?: string }) => Promise<void>;
  onDeleteGuide: (id: string) => Promise<void>;
  onSavePlan: (plan: PublishPlan) => Promise<void>;
  onSaveMultiplier: (mult: ValuationMultiplier) => Promise<void>;
  onUpdateLead: (id: string, updates: { status?: LeadStatus; internalNotes?: string }) => Promise<void>;
  onDeleteLead: (id: string) => Promise<void>;
  onUpdateFormSubmission: (id: string, updates: { status?: FormSubmissionStatus; internalNotes?: string }) => Promise<void>;
  onDeleteFormSubmission: (id: string) => Promise<void>;
  onUpdateUserRole: (profileId: string, role: UserRole) => Promise<void>;
  onUpdateOwnProfile: (updates: {
    fullName: string;
    username?: string;
    phone: string;
    bio?: string;
    avatarUrl?: string;
  }) => Promise<void>;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  dbConnected,
  schemaMissing,
  permissionsMissing = false,
  listings,
  categories,
  settings,
  testimonials,
  faqs,
  guides,
  plans,
  valuationMultipliers,
  favorites,
  leads,
  formSubmissions,
  allUsers,
  onOpenAuth,
  onSelectListing,
  onOpenPublish,
  onToggleFavorite,
  onSaveListing,
  onDeleteListing,
  onPatchListing,
  onSaveSettings,
  onSaveCategory,
  onDeleteCategory,
  onSaveTestimonial,
  onDeleteTestimonial,
  onSaveFaq,
  onDeleteFaq,
  onSaveGuide,
  onDeleteGuide,
  onSavePlan,
  onSaveMultiplier,
  onUpdateLead,
  onDeleteLead,
  onUpdateFormSubmission,
  onDeleteFormSubmission,
  onUpdateUserRole,
  onUpdateOwnProfile,
}) => {
  const isAdmin = currentUser?.role === 'admin';
  const isSellerOrBroker = currentUser?.role === 'vendedor' || currentUser?.role === 'broker';

  const [adminTab, setAdminTab] = useState<
    'overview' | 'catalog' | 'cms' | 'taxonomy' | 'leads' | 'forms' | 'users' | 'profile'
  >('overview');

  // Catalog filter states
  const [catSearch, setCatSearch] = useState('');
  const [catStatusFilter, setCatStatusFilter] = useState<'all' | ListingStatus>('all');
  const [editingListing, setEditingListing] = useState<TraspasoListing | null | 'new'>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Leads state
  const [leadStatusFilter, setLeadStatusFilter] = useState<'all' | LeadStatus>('all');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  // Form submissions filter state
  const [subTypeFilter, setSubTypeFilter] = useState<'all' | FormSubmissionType>('all');
  const [subStatusFilter, setSubStatusFilter] = useState<'all' | FormSubmissionStatus>('all');
  const [subNotesDraft, setSubNotesDraft] = useState<Record<string, string>>({});

  // Categories form
  const [newCatId, setNewCatId] = useState('');
  const [newCatLabel, setNewCatLabel] = useState('');

  // Plan & Multiplier editing drafts
  const [planDrafts, setPlanDrafts] = useState<Record<string, PublishPlan>>({});
  const [multDrafts, setMultDrafts] = useState<Record<string, ValuationMultiplier>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const formatMoney = (val: number) =>
    new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      maximumFractionDigits: 0,
    }).format(val);

  const favoriteListings = useMemo(
    () => listings.filter((l) => favorites.includes(l.id)),
    [listings, favorites]
  );

  const myListings = useMemo(() => {
    if (isAdmin) return listings;
    if (!currentUser) return [];
    return listings.filter((l) => l.ownerId === currentUser.id);
  }, [listings, isAdmin, currentUser]);

  const filteredCatalog = useMemo(() => {
    return myListings.filter((item) => {
      if (catStatusFilter !== 'all' && item.status !== catStatusFilter) return false;
      if (catSearch.trim()) {
        const q = catSearch.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.location.state.toLowerCase().includes(q) ||
          item.categoryLabel.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [myListings, catStatusFilter, catSearch]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => (leadStatusFilter === 'all' ? true : l.status === leadStatusFilter));
  }, [leads, leadStatusFilter]);

  const totalPortfolioValue = useMemo(
    () => listings.filter((l) => l.status === 'activo').reduce((acc, l) => acc + l.price, 0),
    [listings]
  );

  const handleDuplicateListing = async (item: TraspasoListing) => {
    const newId = `TRP-${Math.floor(1000 + Math.random() * 9000)}`;
    const clone: TraspasoListing = {
      ...item,
      id: newId,
      title: `${item.title} (Copia)`,
      slug: `${item.slug}-${newId.toLowerCase()}`,
      status: 'pausado',
      publishedAt: new Date().toISOString().split('T')[0],
      viewsCount: 0,
      leadsCount: 0,
    };
    await onSaveListing(clone);
    notify(`Traspaso duplicado como ${newId} (en estado Pausado).`);
  };

  const handleExportListingsCsv = () => {
    exportToCsv(
      `catalogo-traspasos-${new Date().toISOString().split('T')[0]}.csv`,
      listings.map((l) => ({
        ID: l.id,
        Titulo: l.title,
        EstadoPublicacion: l.status,
        Giro: l.categoryLabel,
        PrecioMXN: l.price,
        RentaMensual: l.monthlyRent,
        VentasMensuales: l.monthlySales,
        UtilidadMensual: l.estimatedProfit,
        Estado: l.location.state,
        Municipio: l.location.cityOrMunicipality,
        Verificado: l.verified ? 'Si' : 'No',
        Destacado: l.featured ? 'Si' : 'No',
        Vendedor: l.sellerName,
        Telefono: l.contactPhone,
      }))
    );
  };

  const handleExportLeadsCsv = () => {
    exportToCsv(
      `leads-traspasos-${new Date().toISOString().split('T')[0]}.csv`,
      leads.map((l) => ({
        Fecha: l.createdAt,
        RefNegocio: l.listingId,
        Negocio: l.listingTitle,
        Comprador: l.buyerName,
        Email: l.buyerEmail,
        Telefono: l.buyerPhone,
        Estatus: l.status,
        Mensaje: l.message,
        NotasInternas: l.internalNotes || '',
      }))
    );
  };

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#0F1014] text-[#F6710C] flex items-center justify-center mx-auto shadow-lg">
          <Lock className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-[#0F1014]">Acceso Restringido al Panel</h2>
          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
            Inicia sesión con tu usuario y contraseña para acceder al panel de administración y gestión de tu cuenta.
          </p>
        </div>
        <button
          onClick={onOpenAuth}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#F6710C] hover:bg-[#e06206] text-white text-sm font-bold rounded-xl shadow-md transition-all"
        >
          <LogIn className="w-4 h-4" />
          Iniciar Sesión
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Bar */}
      <div className="pb-4 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F1014] tracking-tight">
              {isAdmin ? 'Panel Administrador Integral (CMS)' : 'Mi Panel de Control'}
            </h2>
            {currentUser && (
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-[#F6710C]/10 text-[#F6710C] border border-[#F6710C]/20 uppercase">
                {currentUser.role}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {currentUser
              ? `Sesión activa: ${currentUser.email}`
              : 'Inicia sesión con tu cuenta de administrador, broker o vendedor para administrar el sitio y el catálogo en Supabase.'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!currentUser ? (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#F6710C] hover:bg-[#e06206] text-white text-xs font-bold rounded-xl shadow-md"
            >
              <LogIn className="w-4 h-4" />
              Iniciar Sesión / Crear Cuenta Admin
            </button>
          ) : (
            (isAdmin || isSellerOrBroker) && (
              <button
                onClick={() => setEditingListing('new')}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#F6710C] hover:bg-[#e06206] text-white text-xs font-bold rounded-xl shadow-md"
              >
                <PlusCircle className="w-4 h-4" />
                Nuevo Traspaso
              </button>
            )
          )}
        </div>
      </div>

      {/* Supabase Setup Alert if schema not yet executed */}
      {schemaMissing && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Base de datos Supabase conectada, pero las tablas aún no existen</div>
            <p className="mt-1">
              Ejecuta el archivo <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">supabase_schema.sql</code> en el{' '}
              <strong>SQL Editor</strong> de tu proyecto de Supabase y recarga la página. Mientras tanto se muestran datos locales de respaldo.
            </p>
          </div>
        </div>
      )}

      {/* Supabase GRANT permissions alert if tables return 42501 */}
      {!schemaMissing && permissionsMissing && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">Faltan permisos GRANT en las tablas de Supabase (Error 42501)</div>
              <p className="mt-1">
                Tu sesión de administrador está activa, pero Supabase bloqueó la lectura/escritura en <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">public.*</code>. Copia el SQL de permisos, ejecútalo una vez en <strong>Supabase → SQL Editor</strong> y recarga la página para guardar cambios permanentemente.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const grantSql = `GRANT USAGE ON SCHEMA public TO anon, authenticated;\nGRANT SELECT ON TABLE public.site_settings, public.categories, public.traspasos, public.testimonials, public.faqs, public.guides, public.plans, public.valuation_multipliers TO anon;\nGRANT INSERT ON TABLE public.leads, public.form_submissions TO anon;\nGRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;\nGRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;\nGRANT EXECUTE ON FUNCTION public.resolve_login_email(TEXT) TO anon, authenticated;\nGRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;`;
              navigator.clipboard?.writeText(grantSql);
              notify('SQL de permisos copiado. Pégalo y ejecútalo en Supabase -> SQL Editor.');
            }}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            Copiar SQL de Permisos
          </button>
        </div>
      )}

      {toastMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ADMIN & BROKER / SELLER MANAGEMENT NAVIGATION */}
      {/* ==================================================================== */}
      {currentUser && (isAdmin || isSellerOrBroker) ? (
        <>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              onClick={() => setAdminTab('overview')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                adminTab === 'overview'
                  ? 'bg-[#0F1014] text-white'
                  : 'bg-gray-100 text-gray-600 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#F6710C]" />
              Resumen
            </button>
            <button
              onClick={() => setAdminTab('catalog')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                adminTab === 'catalog'
                  ? 'bg-[#0F1014] text-white'
                  : 'bg-gray-100 text-gray-600 hover:text-gray-900'
              }`}
            >
              <Building className="w-3.5 h-3.5 text-[#F6710C]" />
              Catálogo ({myListings.length})
            </button>
            {isAdmin && (
              <>
                <button
                  onClick={() => setAdminTab('cms')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                    adminTab === 'cms'
                      ? 'bg-[#0F1014] text-white'
                      : 'bg-gray-100 text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 text-[#F6710C]" />
                  CMS Sitio Web
                </button>
                <button
                  onClick={() => setAdminTab('taxonomy')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                    adminTab === 'taxonomy'
                      ? 'bg-[#0F1014] text-white'
                      : 'bg-gray-100 text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5 text-[#F6710C]" />
                  Giros, Planes y Valuador
                </button>
              </>
            )}
            <button
              onClick={() => setAdminTab('leads')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                adminTab === 'leads'
                  ? 'bg-[#0F1014] text-white'
                  : 'bg-gray-100 text-gray-600 hover:text-gray-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#F6710C]" />
              Leads / CRM ({leads.length})
            </button>
            {isAdmin && (
              <button
                onClick={() => setAdminTab('forms')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  adminTab === 'forms'
                    ? 'bg-[#0F1014] text-white'
                    : 'bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5 text-[#F6710C]" />
                Formularios ({formSubmissions.length})
              </button>
            )}
            {isAdmin && (
              <button
                onClick={() => setAdminTab('users')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  adminTab === 'users'
                    ? 'bg-[#0F1014] text-white'
                    : 'bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-[#F6710C]" />
                Usuarios y Roles ({allUsers.length})
              </button>
            )}
            <button
              onClick={() => setAdminTab('profile')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                adminTab === 'profile'
                  ? 'bg-[#0F1014] text-white'
                  : 'bg-gray-100 text-gray-600 hover:text-gray-900'
              }`}
            >
              <UserCircle className="w-3.5 h-3.5 text-[#F6710C]" />
              Mi Perfil
            </button>
          </div>

          {/* TAB 1: OVERVIEW */}
          {adminTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-gray-200">
                  <div className="text-xs text-gray-500 font-semibold">Negocios Activos</div>
                  <div className="text-2xl font-extrabold text-[#0F1014] font-mono tabular-nums mt-1">
                    {myListings.filter((l) => l.status === 'activo').length}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-1">
                    {myListings.filter((l) => l.status === 'en_revision').length} en revisión ·{' '}
                    {myListings.filter((l) => l.status === 'vendido').length} vendidos
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-gray-200">
                  <div className="text-xs text-gray-500 font-semibold">Valor de Cartera Activa</div>
                  <div className="text-2xl font-extrabold text-[#0F1014] font-mono tabular-nums mt-1">
                    {formatMoney(totalPortfolioValue)}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-1">Suma total en MXN</div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-gray-200">
                  <div className="text-xs text-gray-500 font-semibold">Prospectos / Leads</div>
                  <div className="text-2xl font-extrabold text-[#F6710C] font-mono tabular-nums mt-1">
                    {leads.length}
                  </div>
                  <div className="text-[11px] text-emerald-700 mt-1">
                    {leads.filter((l) => l.status === 'nuevo').length} nuevos sin atender
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-gray-200">
                  <div className="text-xs text-gray-500 font-semibold flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-[#F6710C]" />
                    Conexión Supabase
                  </div>
                  <div className="text-base font-extrabold text-[#0F1014] mt-1.5">
                    {dbConnected ? 'Sincronizado en vivo' : schemaMissing ? 'SQL Pendiente' : 'Modo Local'}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-1">
                    {dbConnected ? 'PostgreSQL + Storage + Auth' : 'Ejecuta el script SQL inicial'}
                  </div>
                </div>
              </div>

              {/* Quick Export & Actions */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-[#0F1014]">Exportación y Respaldos CSV (Excel)</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Descarga tu catálogo completo o tu base de leads en formato compatible con Microsoft Excel.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={handleExportListingsCsv}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5" /> Exportar Catálogo CSV
                  </button>
                  <button
                    onClick={handleExportLeadsCsv}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Exportar Leads CSV
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CATALOG CRUD */}
          {adminTab === 'catalog' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Buscar por ID, título, estado o giro..."
                    value={catSearch}
                    onChange={(e) => setCatSearch(e.target.value)}
                    className="w-full text-xs border border-gray-300 rounded-lg py-2 pl-9 pr-3"
                  />
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto">
                  <select
                    value={catStatusFilter}
                    onChange={(e) => setCatStatusFilter(e.target.value as any)}
                    className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    <option value="all">Todos los estados</option>
                    <option value="activo">Activos</option>
                    <option value="en_revision">En revisión</option>
                    <option value="pausado">Pausados</option>
                    <option value="vendido">Vendidos / Traspasados</option>
                  </select>
                  <button
                    onClick={() => setEditingListing('new')}
                    className="px-3.5 py-2 bg-[#F6710C] hover:bg-[#e06206] text-white text-xs font-bold rounded-lg whitespace-nowrap"
                  >
                    + Nuevo
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="divide-y divide-gray-100">
                  {filteredCatalog.length === 0 ? (
                    <div className="p-8 text-center text-xs text-gray-500">
                      No hay negocios que coincidan con el filtro actual.
                    </div>
                  ) : (
                    filteredCatalog.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-gray-50/60 transition-colors"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-20 h-16 rounded-lg object-cover bg-gray-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[11px] text-gray-500 flex-wrap">
                              <span className="font-mono font-bold text-gray-700">{item.id}</span>
                              <span>·</span>
                              <span>{item.categoryLabel}</span>
                              <span>·</span>
                              <span>{item.location.cityOrMunicipality}, {item.location.state}</span>
                            </div>
                            <button
                              onClick={() => onSelectListing(item)}
                              className="text-sm font-bold text-[#0F1014] hover:text-[#F6710C] text-left line-clamp-1 mt-0.5"
                            >
                              {item.title}
                            </button>
                            <div className="text-xs font-mono text-gray-700 mt-1">
                              Traspaso: <strong>{formatMoney(item.price)}</strong> · Renta: {formatMoney(item.monthlyRent)} · Leads: {item.leadsCount}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {/* Status dropdown */}
                          <select
                            value={item.status}
                            onChange={async (e) => {
                              const nextStatus = e.target.value as ListingStatus;
                              await onPatchListing(item.id, { status: nextStatus }, { status: nextStatus });
                              notify(`Estado de ${item.id} cambiado a ${nextStatus}.`);
                            }}
                            className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 bg-white font-semibold"
                          >
                            <option value="activo">Activo</option>
                            <option value="en_revision">En revisión</option>
                            <option value="pausado">Pausado</option>
                            <option value="vendido">Vendido</option>
                          </select>

                          {/* 1-click Admin toggles */}
                          {isAdmin && (
                            <>
                              <button
                                onClick={() =>
                                  onPatchListing(item.id, { verified: !item.verified }, { verified: !item.verified })
                                }
                                title="Alternar Verificado"
                                className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border flex items-center gap-1 ${
                                  item.verified
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                    : 'bg-white border-gray-200 text-gray-500'
                                }`}
                              >
                                <ShieldCheck className="w-3.5 h-3.5" /> Verif.
                              </button>
                              <button
                                onClick={() =>
                                  onPatchListing(item.id, { featured: !item.featured }, { featured: !item.featured })
                                }
                                title="Alternar Destacado en Portada"
                                className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border ${
                                  item.featured
                                    ? 'bg-[#0F1014] border-[#0F1014] text-white'
                                    : 'bg-white border-gray-200 text-gray-500'
                                }`}
                              >
                                Destacado
                              </button>
                              <button
                                onClick={() =>
                                  onPatchListing(
                                    item.id,
                                    { opportunity_badge: !item.opportunityBadge },
                                    { opportunityBadge: !item.opportunityBadge }
                                  )
                                }
                                title="Alternar Oportunidad Urgente"
                                className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border flex items-center gap-1 ${
                                  item.opportunityBadge
                                    ? 'bg-[#F6710C] border-[#F6710C] text-white'
                                    : 'bg-white border-gray-200 text-gray-500'
                                }`}
                              >
                                <Zap className="w-3 h-3" /> Urgente
                              </button>
                              <button
                                onClick={() =>
                                  onPatchListing(
                                    item.id,
                                    { is_confidential_location: !item.location.isConfidentialLocation },
                                    {
                                      location: {
                                        ...item.location,
                                        isConfidentialLocation: !item.location.isConfidentialLocation,
                                      },
                                    }
                                  )
                                }
                                title="Alternar Confidencialidad"
                                className={`p-1.5 rounded-lg border ${
                                  item.location.isConfidentialLocation
                                    ? 'bg-amber-50 border-amber-300 text-amber-700'
                                    : 'bg-white border-gray-200 text-gray-400'
                                }`}
                              >
                                <Lock className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          {/* Edit / Duplicate / Delete */}
                          <button
                            onClick={() => setEditingListing(item)}
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-[#0F1014] hover:text-white transition-colors"
                            title="Editar ficha completa"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDuplicateListing(item)}
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100"
                            title="Duplicar negocio"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          {confirmDeleteId === item.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={async () => {
                                  await onDeleteListing(item.id);
                                  setConfirmDeleteId(null);
                                  notify(`Anuncio ${item.id} eliminado.`);
                                }}
                                className="px-2 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold"
                              >
                                ¿Eliminar?
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded-lg border border-gray-200 text-gray-500 text-[11px] font-semibold hover:bg-gray-100"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200"
                              title="Eliminar anuncio"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CMS SITE EDITOR */}
          {adminTab === 'cms' && isAdmin && (
            <AdminCmsEditor
              settings={settings}
              testimonials={testimonials}
              faqs={faqs}
              guides={guides}
              onSaveSettings={onSaveSettings}
              onSaveTestimonial={onSaveTestimonial}
              onDeleteTestimonial={onDeleteTestimonial}
              onSaveFaq={onSaveFaq}
              onDeleteFaq={onDeleteFaq}
              onSaveGuide={onSaveGuide}
              onDeleteGuide={onDeleteGuide}
            />
          )}

          {/* TAB 4: TAXONOMY (CATEGORIES, PLANS, VALUATION) */}
          {adminTab === 'taxonomy' && isAdmin && (
            <div className="space-y-6">
              {/* Categories Manager */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
                <h3 className="text-sm font-bold text-[#0F1014]">
                  Giros / Categorías Comerciales ({categories.length})
                </h3>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Slug ID (ej. gimnasios)"
                    value={newCatId}
                    onChange={(e) =>
                      setNewCatId(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
                    }
                    className="text-xs border border-gray-300 rounded-lg p-2 font-mono"
                  />
                  <input
                    type="text"
                    placeholder="Nombre visible (ej. Gimnasios y Fitness)"
                    value={newCatLabel}
                    onChange={(e) => setNewCatLabel(e.target.value)}
                    className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
                  />
                  <button
                    onClick={async () => {
                      if (!newCatId || !newCatLabel.trim()) return;
                      await onSaveCategory({
                        id: newCatId,
                        label: newCatLabel.trim(),
                        icon: 'Store',
                        sortOrder: categories.length + 1,
                        active: true,
                      });
                      setNewCatId('');
                      setNewCatLabel('');
                      notify('Categoría guardada en Supabase.');
                    }}
                    className="px-4 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Agregar Giro
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {categories.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-3 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                    >
                      <div>
                        <div className="font-bold text-gray-900">{c.label}</div>
                        <div className="text-[10px] font-mono text-gray-500">id: {c.id}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onSaveCategory({ ...c, active: !c.active })}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {c.active ? 'Activo' : 'Oculto'}
                        </button>
                        <button
                          onClick={() => onDeleteCategory(c.id)}
                          className="text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Publish Plans Manager */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
                <h3 className="text-sm font-bold text-[#0F1014]">Planes de Visibilidad y Precios</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {plans.map((p) => {
                    const draft = planDrafts[p.id] || p;
                    return (
                      <div key={p.id} className="border border-gray-200 rounded-xl p-4 space-y-2.5 bg-gray-50">
                        <input
                          type="text"
                          value={draft.name}
                          onChange={(e) =>
                            setPlanDrafts({ ...planDrafts, [p.id]: { ...draft, name: e.target.value } })
                          }
                          className="w-full text-xs font-bold border border-gray-300 rounded-lg p-2 bg-white"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            value={draft.priceMxn}
                            onChange={(e) => {
                              const num = Number(e.target.value);
                              setPlanDrafts({
                                ...planDrafts,
                                [p.id]: {
                                  ...draft,
                                  priceMxn: num,
                                  priceLabel: num === 0 ? 'Gratis' : `$${num.toLocaleString('es-MX')} MXN`,
                                },
                              });
                            }}
                            className="text-xs font-mono border border-gray-300 rounded-lg p-2 bg-white"
                          />
                          <input
                            type="text"
                            value={draft.badge}
                            placeholder="Etiqueta"
                            onChange={(e) =>
                              setPlanDrafts({ ...planDrafts, [p.id]: { ...draft, badge: e.target.value } })
                            }
                            className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
                          />
                        </div>
                        <textarea
                          rows={4}
                          value={draft.features.join('\n')}
                          onChange={(e) =>
                            setPlanDrafts({
                              ...planDrafts,
                              [p.id]: {
                                ...draft,
                                features: e.target.value.split('\n').filter(Boolean),
                              },
                            })
                          }
                          className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
                        />
                        <button
                          onClick={async () => {
                            await onSavePlan(draft);
                            notify(`Plan "${draft.name}" actualizado.`);
                          }}
                          className="w-full py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1"
                        >
                          <Save className="w-3.5 h-3.5" /> Guardar Plan
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Valuation Multipliers Manager */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
                <h3 className="text-sm font-bold text-[#0F1014] flex items-center gap-1.5">
                  <Calculator className="w-4 h-4 text-[#F6710C]" />
                  Múltiplos de la Calculadora de Valuación
                </h3>
                <div className="space-y-2.5">
                  {valuationMultipliers.map((m) => {
                    const draft = multDrafts[m.categoryId] || m;
                    return (
                      <div
                        key={m.categoryId}
                        className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-gray-50 p-3 rounded-xl border border-gray-200"
                      >
                        <div className="md:col-span-2 text-xs font-mono font-bold text-gray-700">
                          {m.categoryId}
                        </div>
                        <input
                          type="text"
                          value={draft.label}
                          onChange={(e) =>
                            setMultDrafts({
                              ...multDrafts,
                              [m.categoryId]: { ...draft, label: e.target.value },
                            })
                          }
                          className="md:col-span-5 text-xs border border-gray-300 rounded-lg p-1.5 bg-white"
                        />
                        <div className="md:col-span-2">
                          <input
                            type="number"
                            value={draft.baseMultiplierMonths}
                            onChange={(e) =>
                              setMultDrafts({
                                ...multDrafts,
                                [m.categoryId]: {
                                  ...draft,
                                  baseMultiplierMonths: Number(e.target.value),
                                },
                              })
                            }
                            title="Meses de utilidad"
                            className="w-full text-xs font-mono border border-gray-300 rounded-lg p-1.5 bg-white"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <input
                            type="number"
                            value={draft.liquorLicenseBonus}
                            onChange={(e) =>
                              setMultDrafts({
                                ...multDrafts,
                                [m.categoryId]: {
                                  ...draft,
                                  liquorLicenseBonus: Number(e.target.value),
                                },
                              })
                            }
                            title="Bono licencia alcoholes MXN"
                            className="w-full text-xs font-mono border border-gray-300 rounded-lg p-1.5 bg-white"
                          />
                        </div>
                        <button
                          onClick={async () => {
                            await onSaveMultiplier(draft);
                            notify(`Múltiplo de ${m.categoryId} guardado.`);
                          }}
                          className="md:col-span-1 py-1.5 px-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg"
                        >
                          OK
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: LEADS CRM */}
          {adminTab === 'leads' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-700">Filtrar estatus:</span>
                  <select
                    value={leadStatusFilter}
                    onChange={(e) => setLeadStatusFilter(e.target.value as any)}
                    className="text-xs border border-gray-300 rounded-lg p-1.5 bg-white"
                  >
                    <option value="all">Todos ({leads.length})</option>
                    <option value="nuevo">Nuevo</option>
                    <option value="contactado">Contactado</option>
                    <option value="en_negociacion">En negociación</option>
                    <option value="cerrado">Cerrado</option>
                    <option value="descartado">Descartado</option>
                  </select>
                </div>
                <button
                  onClick={handleExportLeadsCsv}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-xs font-bold rounded-lg"
                >
                  <Download className="w-3.5 h-3.5" /> Exportar CSV
                </button>
              </div>

              <div className="space-y-3">
                {filteredLeads.length === 0 ? (
                  <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-xs text-gray-500">
                    No hay prospectos en esta categoría todavía.
                  </div>
                ) : (
                  filteredLeads.map((lead) => {
                    const noteVal =
                      notesDraft[lead.id] !== undefined
                        ? notesDraft[lead.id]
                        : lead.internalNotes || '';
                    return (
                      <div
                        key={lead.id}
                        className="bg-white rounded-xl border border-gray-200 p-5 space-y-3"
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                          <div>
                            <div className="text-[11px] text-gray-500 font-mono">
                              {lead.createdAt} · Ref: {lead.listingId}
                            </div>
                            <h4 className="text-sm font-bold text-[#0F1014]">{lead.listingTitle}</h4>
                            <div className="text-xs text-gray-700 mt-1">
                              <strong>{lead.buyerName}</strong> · {lead.buyerEmail} ·{' '}
                              <span className="font-mono">{lead.buyerPhone}</span>
                            </div>
                            <p className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg mt-2 italic">
                              "{lead.message}"
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <select
                              value={lead.status}
                              onChange={async (e) => {
                                await onUpdateLead(lead.id, { status: e.target.value as LeadStatus });
                                notify('Estatus del prospecto actualizado.');
                              }}
                              className="text-xs font-bold border border-gray-300 rounded-lg p-2 bg-white"
                            >
                              <option value="nuevo">Nuevo</option>
                              <option value="contactado">Contactado</option>
                              <option value="en_negociacion">En negociación</option>
                              <option value="cerrado">Cerrado</option>
                              <option value="descartado">Descartado</option>
                            </select>

                            <a
                              href={`https://wa.me/52${lead.buyerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
                                `Hola ${lead.buyerName}, te contactamos respecto a tu consulta sobre "${lead.listingTitle}" (Ref: ${lead.listingId}).`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                            </a>

                            {isAdmin && (
                              <button
                                onClick={() => onDeleteLead(lead.id)}
                                className="p-2 text-gray-400 hover:text-red-600 border border-gray-200 rounded-lg"
                                title="Eliminar lead"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-gray-100">
                          <input
                            type="text"
                            placeholder="Notas privadas de seguimiento interno..."
                            value={noteVal}
                            onChange={(e) =>
                              setNotesDraft({ ...notesDraft, [lead.id]: e.target.value })
                            }
                            className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-1.5 bg-gray-50"
                          />
                          <button
                            onClick={async () => {
                              await onUpdateLead(lead.id, { internalNotes: noteVal });
                              notify('Nota interna guardada.');
                            }}
                            className="px-3 py-1.5 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg"
                          >
                            Guardar Nota
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 5b: FORMULARIOS TRADIA SUBMISSIONS */}
          {adminTab === 'forms' && isAdmin && (() => {
            const filteredSubs = formSubmissions.filter((s) => {
              if (subTypeFilter !== 'all' && s.formType !== subTypeFilter) return false;
              if (subStatusFilter !== 'all' && s.status !== subStatusFilter) return false;
              return true;
            });

            const typeBadgeMap: Record<FormSubmissionType, { label: string; cls: string }> = {
              clasificado: { label: 'Clasificado', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
              buscador: { label: 'Buscador ($350)', cls: 'bg-purple-50 text-purple-700 border-purple-200' },
              traspaso: { label: 'Traspaso', cls: 'bg-orange-50 text-[#F6710C] border-orange-200' },
            };

            const handleExportSubsCsv = () => {
              exportToCsv(
                `formularios-tradia-${new Date().toISOString().split('T')[0]}.csv`,
                filteredSubs.map((s) => ({
                  Fecha: s.createdAt,
                  Formulario: typeBadgeMap[s.formType]?.label || s.formType,
                  Contacto: s.contactName,
                  WhatsApp: s.whatsapp,
                  Negocio_o_Titulo: s.titleOrBusiness,
                  Zona_Ubicacion: s.zoneOrLocation,
                  Paquete: s.packageSelected,
                  Estatus: s.status,
                  Notas: s.internalNotes || '',
                  Resumen: s.summaryText.replace(/\n/g, ' | '),
                }))
              );
              notify('Solicitudes exportadas a CSV.');
            };

            return (
              <div className="space-y-4">
                {/* Summary KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="text-[11px] font-bold text-gray-500">Total Solicitudes</div>
                    <div className="text-2xl font-extrabold text-[#0F1014] mt-1">
                      {formSubmissions.length}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="text-[11px] font-bold text-blue-600">Clasificados</div>
                    <div className="text-2xl font-extrabold text-[#0F1014] mt-1">
                      {formSubmissions.filter((s) => s.formType === 'clasificado').length}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="text-[11px] font-bold text-purple-600">Buscador de Negocios</div>
                    <div className="text-2xl font-extrabold text-[#0F1014] mt-1">
                      {formSubmissions.filter((s) => s.formType === 'buscador').length}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="text-[11px] font-bold text-[#F6710C]">Traspasos</div>
                    <div className="text-2xl font-extrabold text-[#0F1014] mt-1">
                      {formSubmissions.filter((s) => s.formType === 'traspaso').length}
                    </div>
                  </div>
                </div>

                {/* Filters & Export */}
                <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {(['all', 'clasificado', 'buscador', 'traspaso'] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setSubTypeFilter(t)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                          subTypeFilter === t
                            ? 'bg-[#0F1014] text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {t === 'all'
                          ? 'Todos'
                          : t === 'clasificado'
                          ? 'Clasificados'
                          : t === 'buscador'
                          ? 'Buscador'
                          : 'Traspasos'}
                      </button>
                    ))}
                    <select
                      value={subStatusFilter}
                      onChange={(e) => setSubStatusFilter(e.target.value as any)}
                      className="text-xs font-bold border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white"
                    >
                      <option value="all">Todos los estatus</option>
                      <option value="nuevo">Nuevo</option>
                      <option value="en_seguimiento">En seguimiento</option>
                      <option value="cerrado">Cerrado</option>
                      <option value="descartado">Descartado</option>
                    </select>
                  </div>

                  <button
                    onClick={handleExportSubsCsv}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-xs font-bold rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5" /> Exportar CSV
                  </button>
                </div>

                {/* Submissions List */}
                <div className="space-y-3">
                  {filteredSubs.length === 0 ? (
                    <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-xs text-gray-500">
                      Aún no hay solicitudes registradas con estos filtros.
                    </div>
                  ) : (
                    filteredSubs.map((sub) => {
                      const badge = typeBadgeMap[sub.formType];
                      const noteVal =
                        subNotesDraft[sub.id] !== undefined
                          ? subNotesDraft[sub.id]
                          : sub.internalNotes || '';
                      const waDigits = sub.whatsapp.replace(/\D/g, '');
                      const waTarget = waDigits.startsWith('52') ? waDigits : `52${waDigits}`;

                      return (
                        <div
                          key={sub.id}
                          className="bg-white rounded-xl border border-gray-200 p-5 space-y-3"
                        >
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${badge.cls}`}
                                >
                                  {badge.label}
                                </span>
                                <span className="text-[11px] text-gray-500 font-mono">
                                  {sub.createdAt}
                                </span>
                                {sub.packageSelected && (
                                  <span className="text-[11px] font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                                    {sub.packageSelected}
                                  </span>
                                )}
                              </div>
                              <h4 className="text-sm font-bold text-[#0F1014]">
                                {sub.titleOrBusiness || 'Solicitud sin título'}
                              </h4>
                              <div className="text-xs text-gray-700">
                                <strong>{sub.contactName}</strong> ·{' '}
                                <span className="font-mono">{sub.whatsapp}</span>
                                {sub.zoneOrLocation ? ` · ${sub.zoneOrLocation}` : ''}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <select
                                value={sub.status}
                                onChange={async (e) => {
                                  await onUpdateFormSubmission(sub.id, {
                                    status: e.target.value as FormSubmissionStatus,
                                  });
                                  notify('Estatus de solicitud actualizado.');
                                }}
                                className="text-xs font-bold border border-gray-300 rounded-lg p-2 bg-white"
                              >
                                <option value="nuevo">Nuevo</option>
                                <option value="en_seguimiento">En seguimiento</option>
                                <option value="cerrado">Cerrado</option>
                                <option value="descartado">Descartado</option>
                              </select>

                              <a
                                href={`https://wa.me/${waTarget}?text=${encodeURIComponent(
                                  `Hola ${sub.contactName}, recibimos tu solicitud de ${badge.label} en Tradia (${sub.titleOrBusiness}). ¿En qué te podemos apoyar?`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg"
                              >
                                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                              </a>

                              <button
                                onClick={async () => {
                                  await onDeleteFormSubmission(sub.id);
                                  notify('Solicitud eliminada.');
                                }}
                                className="p-2 text-gray-400 hover:text-red-600 border border-gray-200 rounded-lg"
                                title="Eliminar solicitud"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <pre className="text-xs text-gray-700 bg-gray-50 border border-gray-100 rounded-lg p-3 whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto">
                            {sub.summaryText}
                          </pre>

                          <div className="flex gap-2 pt-2 border-t border-gray-100">
                            <input
                              type="text"
                              placeholder="Notas privadas de seguimiento interno..."
                              value={noteVal}
                              onChange={(e) =>
                                setSubNotesDraft({ ...subNotesDraft, [sub.id]: e.target.value })
                              }
                              className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-1.5 bg-gray-50"
                            />
                            <button
                              onClick={async () => {
                                await onUpdateFormSubmission(sub.id, { internalNotes: noteVal });
                                notify('Nota interna guardada.');
                              }}
                              className="px-3 py-1.5 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg"
                            >
                              Guardar Nota
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })()}

          {/* TAB 6: USERS & ROLES */}
          {adminTab === 'users' && isAdmin && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="text-sm font-bold text-[#0F1014]">
                  Control de Accesos y Roles de Usuarios ({allUsers.length})
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Asigna permisos de Administrador, Broker, Vendedor o Comprador a los usuarios registrados en Supabase Auth.
                </p>
              </div>
              <div className="divide-y divide-gray-100">
                {allUsers.map((u) => (
                  <div key={u.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      {u.avatarUrl ? (
                        <img
                          src={u.avatarUrl}
                          alt={u.fullName || u.email}
                          className="w-9 h-9 rounded-full object-cover border border-gray-200 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#0F1014] text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {(u.fullName || u.username || u.email || 'U').slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-gray-900">
                          {u.fullName || 'Usuario sin nombre'}{' '}
                          {u.username && (
                            <span className="font-mono text-[11px] text-gray-500">@{u.username}</span>
                          )}{' '}
                          {u.id === currentUser.id && (
                            <span className="text-[#F6710C] font-semibold">(Tú)</span>
                          )}
                        </div>
                        <div className="text-gray-500">
                          {u.email} {u.phone ? `· ${u.phone}` : ''}
                        </div>
                      </div>
                    </div>
                    <select
                      value={u.role}
                      disabled={u.id === currentUser.id}
                      onChange={async (e) => {
                        await onUpdateUserRole(u.id, e.target.value as UserRole);
                        notify(`Rol de ${u.username || u.email} actualizado.`);
                      }}
                      className="text-xs font-bold border border-gray-300 rounded-lg p-2 bg-white disabled:opacity-50"
                    >
                      <option value="admin">Administrador</option>
                      <option value="broker">Broker Comercial</option>
                      <option value="vendedor">Vendedor / Propietario</option>
                      <option value="comprador">Comprador</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: MY PROFILE */}
          {adminTab === 'profile' && (
            <UserProfilePanel currentUser={currentUser} onUpdateProfile={onUpdateOwnProfile} />
          )}
        </>
      ) : (
        /* BUYER / GUEST PANEL */
        <div className="space-y-8">
          {currentUser && (
            <UserProfilePanel currentUser={currentUser} onUpdateProfile={onUpdateOwnProfile} />
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-xl border border-gray-200">
              <div className="flex items-center justify-between text-gray-500 text-xs">
                <span>Negocios Favoritos</span>
                <Heart className="w-4 h-4 text-red-500" />
              </div>
              <div className="text-2xl font-extrabold text-[#0F1014] mt-2 font-mono">
                {favoriteListings.length}
              </div>
              <div className="text-[11px] text-gray-400 mt-1">Guardados para seguimiento</div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-gray-200">
              <div className="flex items-center justify-between text-gray-500 text-xs">
                <span>Consultas Enviadas</span>
                <MessageSquare className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-extrabold text-[#0F1014] mt-2 font-mono">
                {leads.length}
              </div>
              <div className="text-[11px] text-gray-400 mt-1">Historial de contactos</div>
            </div>

            <div className="bg-gray-50 p-5 rounded-xl border border-gray-200 flex flex-col justify-between">
              <div className="text-xs font-bold text-[#0F1014]">¿Eres dueño o administrador?</div>
              <p className="text-[11px] text-gray-600 mt-1">
                Inicia sesión para editar el sitio web completo o administrar tus traspasos.
              </p>
              <button
                onClick={currentUser ? onOpenPublish : onOpenAuth}
                className="mt-3 px-3 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg transition-colors"
              >
                {currentUser ? 'Publicar mi Negocio' : 'Acceder al Panel Admin'}
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-[#0F1014] mb-4">
              Tus Traspasos Guardados ({favoriteListings.length})
            </h3>
            {favoriteListings.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-xs text-gray-500">
                No tienes traspasos en favoritos todavía.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {favoriteListings.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[16/10] rounded-lg overflow-hidden mb-2 bg-gray-100">
                        <img src={item.images[0]} alt={item.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>
                      <div className="text-[10px] text-[#F6710C] font-bold uppercase">{item.categoryLabel}</div>
                      <h4 className="text-xs font-bold text-[#0F1014] line-clamp-1 mt-0.5">{item.title}</h4>
                      <div className="text-base font-extrabold text-[#0F1014] font-mono mt-2">
                        {formatMoney(item.price)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => onSelectListing(item)}
                        className="flex-1 py-1.5 px-3 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-semibold rounded-lg"
                      >
                        Ver Ficha
                      </button>
                      <button
                        onClick={() => onToggleFavorite(item.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg border border-gray-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full Listing Editor Modal */}
      {editingListing && (
        <AdminListingEditorModal
          initialListing={editingListing === 'new' ? null : editingListing}
          categories={categories}
          ownerId={currentUser?.id}
          isAdmin={isAdmin}
          onClose={() => setEditingListing(null)}
          onSave={async (saved) => {
            await onSaveListing(saved);
            notify(`Traspaso "${saved.title}" guardado correctamente.`);
          }}
        />
      )}
    </div>
  );
};
