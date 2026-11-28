import React, { useState, useEffect, useCallback } from 'react';
import {
  Save,
  Plus,
  Trash2,
  Upload,
  Globe,
  Layout,
  ListChecks,
  Megaphone,
  MessageSquareQuote,
  Scale,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Phone,
  MessageCircle,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  ClipboardList,
} from 'lucide-react';
import {
  FaqItem,
  GuideItem,
  HeroSlide,
  SiteSettings,
  SocialPlatform,
  StorageMediaItem,
  TestimonialItem,
} from '../types/traspaso';
import { deleteMediaFile, listMediaFiles, uploadMediaFile } from '../lib/supabase';
import { DEFAULT_FORMS_CONFIG } from '../data/defaultCmsData';

interface AdminCmsEditorProps {
  settings: SiteSettings;
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  guides: GuideItem[];
  onSaveSettings: (updated: SiteSettings) => Promise<void>;
  onSaveTestimonial: (item: Omit<TestimonialItem, 'id'> & { id?: string }) => Promise<void>;
  onDeleteTestimonial: (id: string) => Promise<void>;
  onSaveFaq: (item: Omit<FaqItem, 'id'> & { id?: string }) => Promise<void>;
  onDeleteFaq: (id: string) => Promise<void>;
  onSaveGuide: (item: Omit<GuideItem, 'id'> & { id?: string }) => Promise<void>;
  onDeleteGuide: (id: string) => Promise<void>;
}

type CmsSection =
  | 'brand'
  | 'visibility'
  | 'hero'
  | 'contact'
  | 'forms'
  | 'how_cta'
  | 'testimonials'
  | 'media'
  | 'legal';

export const AdminCmsEditor: React.FC<AdminCmsEditorProps> = ({
  settings,
  testimonials,
  faqs,
  guides,
  onSaveSettings,
  onSaveTestimonial,
  onDeleteTestimonial,
  onSaveFaq,
  onDeleteFaq,
  onSaveGuide,
  onDeleteGuide,
}) => {
  const [section, setSection] = useState<CmsSection>('brand');
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Media library state
  const [mediaFiles, setMediaFiles] = useState<StorageMediaItem[]>([]);
  const [loadingMedia, setLoadingMedia] = useState(false);

  // New Testimonial / FAQ / Guide forms
  const [newTest, setNewTest] = useState({ name: '', role: '', city: '', quote: '', outcome: '' });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });
  const [newGuide, setNewGuide] = useState({
    title: '',
    category: 'Finanzas & M&A',
    readTime: '5 min lectura',
    summary: '',
    content: '',
  });

  // New Contact items
  const [newPhone, setNewPhone] = useState({ label: '', number: '' });
  const [newEmail, setNewEmail] = useState({ label: '', email: '' });
  const [newLink, setNewLink] = useState({ label: '', url: '' });
  const [newSocial, setNewSocial] = useState<{ platform: SocialPlatform; label: string; url: string }>({
    platform: 'instagram',
    label: 'Instagram',
    url: '',
  });

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4500);
  };

  const refreshMedia = useCallback(async () => {
    setLoadingMedia(true);
    const items = await listMediaFiles(['cms', 'slides', 'listings', 'avatars']);
    setMediaFiles(items);
    setLoadingMedia(false);
  }, []);

  useEffect(() => {
    if (section === 'media') {
      refreshMedia();
    }
  }, [section, refreshMedia]);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      await onSaveSettings(draft);
      showMsg('ok', 'Cambios guardados en Supabase y publicados en vivo.');
    } catch (err: any) {
      showMsg('err', err?.message || 'Error al guardar configuración.');
    } finally {
      setSaving(false);
    }
  };

  const handleDirectUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    folder: string,
    key: string,
    onUrl: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey(key);
    const res = await uploadMediaFile(file, folder);
    setUploadingKey(null);
    if (res.error) {
      showMsg('err', res.error);
    } else if (res.url) {
      onUrl(res.url);
      showMsg('ok', 'Fotografía subida a Supabase Storage. Presiona "Guardar Cambios en Vivo".');
    }
    e.target.value = '';
  };

  const handleUploadNewSlide = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKey('new-slide');
    const res = await uploadMediaFile(file, 'slides');
    setUploadingKey(null);
    if (res.error) {
      showMsg('err', res.error);
    } else if (res.url) {
      const nextSlide: HeroSlide = {
        id: `slide-${Date.now()}`,
        imageUrl: res.url,
        badge: 'Nueva Oportunidad Comercial',
        title: 'Título de la Nueva Diapositiva',
        subtitle: 'Describe el beneficio o campaña comercial destacada.',
        buttonText: 'Explorar Catálogo',
        buttonAction: 'catalog',
        active: true,
      };
      setDraft((prev) => ({ ...prev, heroSlides: [...prev.heroSlides, nextSlide] }));
      showMsg('ok', 'Slide creado con foto en Supabase Storage. Edita sus textos y guarda.');
    }
    e.target.value = '';
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.heroSlides.length) return;
    const copy = [...draft.heroSlides];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setDraft({ ...draft, heroSlides: copy });
  };

  const toggleVisibility = (key: keyof SiteSettings['sectionVisibility']) => {
    setDraft((prev) => ({
      ...prev,
      sectionVisibility: {
        ...prev.sectionVisibility,
        [key]: !prev.sectionVisibility[key],
      },
    }));
  };

  const subTabs: { id: CmsSection; label: string; icon: React.ComponentType<any> }[] = [
    { id: 'brand', label: 'Identidad y Logo', icon: Globe },
    { id: 'visibility', label: 'Secciones ON/OFF', icon: Eye },
    { id: 'hero', label: 'Portada y Slider', icon: Layout },
    { id: 'contact', label: 'Contacto, Redes y WhatsApp', icon: Phone },
    { id: 'forms', label: 'Formularios Tradia', icon: ClipboardList },
    { id: 'how_cta', label: 'Proceso y CTA', icon: Megaphone },
    { id: 'testimonials', label: 'Métricas y Testimonios', icon: MessageSquareQuote },
    { id: 'media', label: 'Biblioteca de Fotos', icon: ImageIcon },
    { id: 'legal', label: 'FAQ, Guías y Legal', icon: Scale },
  ];

  const visibilityItems: {
    key: keyof SiteSettings['sectionVisibility'];
    label: string;
    desc: string;
  }[] = [
    { key: 'showHero', label: 'Portada Principal (Hero / Slider)', desc: 'Banner superior con buscador y diapositivas' },
    { key: 'showQuickCategories', label: 'Botones Rápidos de Giros Populares', desc: 'Accesos directos debajo del buscador principal' },
    { key: 'showFeaturedListings', label: 'Sección Traspasos Destacados', desc: 'Carrusel / grid de anuncios premium verificados' },
    { key: 'showRecentListings', label: 'Sección Traspasos Recientes', desc: 'Últimos negocios agregados al catálogo' },
    { key: 'showHowItWorks', label: 'Sección Cómo Funciona el Traspaso', desc: 'Bloque de pasos y proceso legal seguro' },
    { key: 'showHowItWorksBanner', label: 'Banner de Asesoría Notarial', desc: 'Franja oscura informativa al pie de Cómo Funciona' },
    { key: 'showDualCta', label: 'Sección Llamada a la Acción Dual', desc: 'Bloque contenedor Comprador vs. Vendedor' },
    { key: 'showBuyerCard', label: 'Tarjeta "Busco un Negocio"', desc: 'Tarjeta oscura para inversionistas y compradores' },
    { key: 'showSellerCard', label: 'Tarjeta "Quiero Traspasar mi Negocio"', desc: 'Tarjeta clara para propietarios y vendedores' },
    { key: 'showMetrics', label: 'Barra de Métricas / Gráficos KPI', desc: 'Indicadores numéricos de la plataforma' },
    { key: 'showTestimonials', label: 'Tarjetas de Testimonios', desc: 'Casos de éxito y reseñas de clientes' },
    { key: 'showContactSection', label: 'Sección de Contacto y Redes', desc: 'Tarjetas de teléfonos, correos, oficinas y redes' },
  ];

  return (
    <div className="space-y-6">
      {/* Sub-navigation + Global Save */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {subTabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSection(t.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  section === t.id
                    ? 'bg-[#0F1014] text-white'
                    : 'bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#F6710C]" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleSaveSettings}
          disabled={saving}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#F6710C] hover:bg-[#e06206] disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-sm shrink-0"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Guardando...' : 'Guardar Cambios en Vivo'}
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 1. BRAND, COLORS & DIRECT LOGO UPLOAD */}
      {section === 'brand' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <h3 className="text-sm font-bold text-[#0F1014]">Identidad Corporativa, Colores y Logotipo</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre Comercial</label>
                <input
                  type="text"
                  value={draft.brandName}
                  onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Color Principal (Header/Footer)</label>
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg p-1.5">
                    <input
                      type="color"
                      value={draft.primaryColor}
                      onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border-0"
                    />
                    <span className="text-xs font-mono text-gray-700">{draft.primaryColor}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Color de Acento (Botones)</label>
                  <div className="flex items-center gap-2 border border-gray-300 rounded-lg p-1.5">
                    <input
                      type="color"
                      value={draft.accentColor}
                      onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })}
                      className="w-8 h-8 rounded cursor-pointer border-0"
                    />
                    <span className="text-xs font-mono text-gray-700">{draft.accentColor}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Logo Upload (No URL Input) */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3">
              <div className="text-xs font-bold text-[#0F1014]">Logotipo Oficial (Supabase Storage)</div>
              <div className="bg-[#0F1014] rounded-xl p-4 flex items-center justify-center min-h-[88px]">
                {draft.logoUrl ? (
                  <img
                    src={draft.logoUrl}
                    alt={draft.brandName}
                    referrerPolicy="no-referrer"
                    className="max-h-14 w-auto object-contain"
                  />
                ) : (
                  <span className="text-xs text-gray-400">Sin logotipo cargado</span>
                )}
              </div>
              <label className="w-full py-2.5 px-4 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2 transition-colors">
                <Upload className="w-4 h-4" />
                {uploadingKey === 'logo' ? 'Subiendo logotipo a Supabase...' : 'Subir Nuevo Logotipo (PNG/JPG/WebP)'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    handleDirectUpload(e, 'cms', 'logo', (url) =>
                      setDraft((prev) => ({ ...prev, logoUrl: url }))
                    )
                  }
                  className="hidden"
                  disabled={uploadingKey === 'logo'}
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Descripción en Pie de Página</label>
              <textarea
                rows={3}
                value={draft.footerBio}
                onChange={(e) => setDraft({ ...draft, footerBio: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Deslinde Legal en Footer</label>
              <textarea
                rows={3}
                value={draft.footerDisclaimer}
                onChange={(e) => setDraft({ ...draft, footerDisclaimer: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. SECTIONS & CARDS VISIBILITY SWITCHES */}
      {section === 'visibility' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#0F1014]">
              Control de Secciones y Tarjetas de Información (ON / OFF)
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Activa o desactiva cualquier sección o tarjeta del sitio web con un clic y presiona "Guardar Cambios en Vivo".
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibilityItems.map((item) => {
              const active = draft.sectionVisibility[item.key] !== false;
              return (
                <div
                  key={item.key}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                    active ? 'bg-white border-gray-200' : 'bg-gray-50 border-gray-200 opacity-75'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-[#0F1014]">{item.label}</div>
                    <div className="text-[11px] text-gray-500">{item.desc}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleVisibility(item.key)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition-colors ${
                      active
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                    }`}
                  >
                    {active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {active ? 'Visible' : 'Oculta'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. HERO & SLIDER MANAGER */}
      {section === 'hero' && (
        <div className="space-y-6">
          {/* Slider Mode & Main Hero Photo */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-[#0F1014]">Portada Principal y Modo Slider</h3>
                <p className="text-xs text-gray-500">
                  Puedes usar un carrusel de diapositivas administrable o una portada fija con fotografía principal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, heroUseSlider: !draft.heroUseSlider })}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors shrink-0 ${
                  draft.heroUseSlider
                    ? 'bg-[#F6710C] text-white'
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                {draft.heroUseSlider ? 'Modo Slider: ACTIVADO' : 'Modo Imagen Única'}
              </button>
            </div>

            {/* Direct Main Header Photo Upload */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-gray-50 p-4 rounded-xl border border-gray-200">
              <div className="aspect-[16/9] rounded-lg overflow-hidden bg-[#0F1014] border border-gray-300">
                <img
                  src={draft.heroImageUrl}
                  alt="Imagen principal"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <div className="text-xs font-bold text-[#0F1014]">
                  Fotografía Principal del Header (Respaldo / Modo Imagen Única)
                </div>
                <p className="text-[11px] text-gray-500">
                  Sube una fotografía horizontal de alta resolución directamente desde tu equipo a Supabase Storage.
                </p>
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingKey === 'hero-main' ? 'Subiendo foto...' : 'Subir Fotografía Principal'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) =>
                      handleDirectUpload(e, 'cms', 'hero-main', (url) =>
                        setDraft((prev) => ({ ...prev, heroImageUrl: url }))
                      )
                    }
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Slider Slides List */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-500">
                  Diapositivas del Slider Principal ({draft.heroSlides.length})
                </h4>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F6710C] hover:bg-[#e06206] text-white text-xs font-bold rounded-lg cursor-pointer">
                  <Plus className="w-3.5 h-3.5" />
                  {uploadingKey === 'new-slide' ? 'Subiendo...' : 'Subir Foto y Crear Nuevo Slide'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUploadNewSlide}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="space-y-4">
                {draft.heroSlides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 grid grid-cols-1 lg:grid-cols-12 gap-4"
                  >
                    <div className="lg:col-span-4 space-y-2">
                      <div className="aspect-[16/10] rounded-lg overflow-hidden bg-[#0F1014] border border-gray-200 relative">
                        <img
                          src={slide.imageUrl}
                          alt={slide.title}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 left-2 bg-black/75 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                          Slide #{idx + 1}
                        </span>
                      </div>
                      <label className="w-full py-1.5 px-3 bg-[#0F1014] hover:bg-[#F6710C] text-white text-[11px] font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingKey === `slide-${slide.id}` ? 'Subiendo...' : 'Cambiar Foto del Slide'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) =>
                            handleDirectUpload(e, 'slides', `slide-${slide.id}`, (url) => {
                              const next = [...draft.heroSlides];
                              next[idx] = { ...next[idx], imageUrl: url };
                              setDraft({ ...draft, heroSlides: next });
                            })
                          }
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="lg:col-span-8 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...draft.heroSlides];
                            next[idx] = { ...next[idx], active: !next[idx].active };
                            setDraft({ ...draft, heroSlides: next });
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            slide.active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {slide.active ? 'Slide Activo' : 'Slide Desactivado'}
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveSlide(idx, -1)}
                            disabled={idx === 0}
                            className="p-1.5 rounded bg-white border border-gray-200 text-gray-600 disabled:opacity-40"
                            title="Subir orden"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSlide(idx, 1)}
                            disabled={idx === draft.heroSlides.length - 1}
                            className="p-1.5 rounded bg-white border border-gray-200 text-gray-600 disabled:opacity-40"
                            title="Bajar orden"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                heroSlides: draft.heroSlides.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-1.5 rounded bg-white border border-gray-200 text-red-500 hover:bg-red-50"
                            title="Eliminar slide"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Etiqueta superior (Badge)"
                          value={slide.badge}
                          onChange={(e) => {
                            const next = [...draft.heroSlides];
                            next[idx] = { ...next[idx], badge: e.target.value };
                            setDraft({ ...draft, heroSlides: next });
                          }}
                          className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Texto del botón"
                          value={slide.buttonText}
                          onChange={(e) => {
                            const next = [...draft.heroSlides];
                            next[idx] = { ...next[idx], buttonText: e.target.value };
                            setDraft({ ...draft, heroSlides: next });
                          }}
                          className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
                        />
                      </div>

                      <input
                        type="text"
                        placeholder="Título del slide"
                        value={slide.title}
                        onChange={(e) => {
                          const next = [...draft.heroSlides];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setDraft({ ...draft, heroSlides: next });
                        }}
                        className="w-full text-xs font-bold border border-gray-300 rounded-lg p-2 bg-white"
                      />

                      <textarea
                        rows={2}
                        placeholder="Subtítulo del slide"
                        value={slide.subtitle}
                        onChange={(e) => {
                          const next = [...draft.heroSlides];
                          next[idx] = { ...next[idx], subtitle: e.target.value };
                          setDraft({ ...draft, heroSlides: next });
                        }}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
                      />

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                          Acción al pulsar el botón
                        </label>
                        <select
                          value={slide.buttonAction}
                          onChange={(e) => {
                            const next = [...draft.heroSlides];
                            next[idx] = {
                              ...next[idx],
                              buttonAction: e.target.value as HeroSlide['buttonAction'],
                            };
                            setDraft({ ...draft, heroSlides: next });
                          }}
                          className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
                        >
                          <option value="catalog">Ir al Catálogo de Negocios</option>
                          <option value="publish">Abrir Publicar mi Traspaso</option>
                          <option value="valuation">Abrir Calculadora de Valuación</option>
                          <option value="how_it_works">Ver Cómo Funciona</option>
                          <option value="contact">Ir a Sección de Contacto</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Static Hero Texts + Trust Points */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">
              Textos Fijos de Portada y Puntos de Confianza
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Insignia Principal"
                value={draft.heroBadge}
                onChange={(e) => setDraft({ ...draft, heroBadge: e.target.value })}
                className="text-xs border border-gray-300 rounded-lg p-2.5"
              />
              <input
                type="text"
                placeholder="Sub-insignia"
                value={draft.heroSubBadge}
                onChange={(e) => setDraft({ ...draft, heroSubBadge: e.target.value })}
                className="text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Título Línea 1"
                value={draft.heroTitleLine1}
                onChange={(e) => setDraft({ ...draft, heroTitleLine1: e.target.value })}
                className="text-xs border border-gray-300 rounded-lg p-2.5"
              />
              <input
                type="text"
                placeholder="Texto Destacado"
                value={draft.heroTitleHighlight}
                onChange={(e) => setDraft({ ...draft, heroTitleHighlight: e.target.value })}
                className="text-xs border border-gray-300 rounded-lg p-2.5 font-semibold text-[#F6710C]"
              />
              <input
                type="text"
                placeholder="Título Línea 2"
                value={draft.heroTitleLine2}
                onChange={(e) => setDraft({ ...draft, heroTitleLine2: e.target.value })}
                className="text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <textarea
              rows={2}
              value={draft.heroSubtitle}
              onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
              className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
            />
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Puntos de Confianza (uno por línea)
              </label>
              <textarea
                rows={4}
                value={draft.heroTrustPoints.join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    heroTrustPoints: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                  })
                }
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. CONTACT, SOCIALS & FLOATING WHATSAPP */}
      {section === 'contact' && (
        <div className="space-y-6">
          {/* WhatsApp Floating Widget Config */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#25D366]/15 text-[#25D366] flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0F1014]">Botón Flotante de WhatsApp</h3>
                  <p className="text-xs text-gray-500">
                    Personaliza el número destino, mensaje inicial y etiqueta del botón flotante.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    whatsappWidget: {
                      ...draft.whatsappWidget,
                      enabled: !draft.whatsappWidget.enabled,
                    },
                  })
                }
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${
                  draft.whatsappWidget.enabled
                    ? 'bg-[#25D366] text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {draft.whatsappWidget.enabled ? 'Activado' : 'Desactivado'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Número de WhatsApp (con código de país, sin +)
                </label>
                <input
                  type="text"
                  value={draft.whatsappWidget.phone}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      whatsappNumber: e.target.value,
                      whatsappWidget: { ...draft.whatsappWidget, phone: e.target.value },
                    })
                  }
                  placeholder="525541829033"
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Texto / Etiqueta junto al botón
                </label>
                <input
                  type="text"
                  value={draft.whatsappWidget.label}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      whatsappWidget: { ...draft.whatsappWidget, label: e.target.value },
                    })
                  }
                  placeholder="¿Necesitas ayuda? Escríbenos"
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Mensaje predeterminado al abrir WhatsApp
              </label>
              <textarea
                rows={2}
                value={draft.whatsappWidget.message}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    whatsappWidget: { ...draft.whatsappWidget, message: e.target.value },
                  })
                }
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
          </div>

          {/* Office & Hours */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">Dirección y Horarios de Atención</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Dirección de Oficinas</label>
                <input
                  type="text"
                  value={draft.officeAddress}
                  onChange={(e) => setDraft({ ...draft, officeAddress: e.target.value })}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Horarios de Atención</label>
                <input
                  type="text"
                  value={draft.officeHours}
                  onChange={(e) => setDraft({ ...draft, officeHours: e.target.value })}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                />
              </div>
            </div>
          </div>

          {/* Phones & Emails Lists */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Phones */}
            <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-600">
                Teléfonos de Contacto ({draft.contactPhones.length})
              </h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Etiqueta (ej. Oficina CDMX)"
                  value={newPhone.label}
                  onChange={(e) => setNewPhone({ ...newPhone, label: e.target.value })}
                  className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
                />
                <input
                  type="text"
                  placeholder="+52 55 0000 0000"
                  value={newPhone.number}
                  onChange={(e) => setNewPhone({ ...newPhone, number: e.target.value })}
                  className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newPhone.number.trim()) return;
                    setDraft({
                      ...draft,
                      contactPhone: draft.contactPhones.length === 0 ? newPhone.number.trim() : draft.contactPhone,
                      contactPhones: [
                        ...draft.contactPhones,
                        {
                          id: `ph-${Date.now()}`,
                          label: newPhone.label.trim() || 'Teléfono',
                          number: newPhone.number.trim(),
                          active: true,
                        },
                      ],
                    });
                    setNewPhone({ label: '', number: '' });
                  }}
                  className="px-3 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white rounded-lg text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {draft.contactPhones.map((ph, idx) => (
                  <div
                    key={ph.id}
                    className="flex items-center justify-between gap-2 p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-[#0F1014]">{ph.label}: </span>
                      <span className="text-gray-600">{ph.number}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...draft.contactPhones];
                          next[idx] = { ...next[idx], active: !next[idx].active };
                          setDraft({ ...draft, contactPhones: next });
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ph.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {ph.active ? 'Activo' : 'Oculto'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            contactPhones: draft.contactPhones.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Emails */}
            <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-600">
                Correos Electrónicos ({draft.contactEmails.length})
              </h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Etiqueta (ej. Ventas)"
                  value={newEmail.label}
                  onChange={(e) => setNewEmail({ ...newEmail, label: e.target.value })}
                  className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
                />
                <input
                  type="email"
                  placeholder="correo@empresa.com"
                  value={newEmail.email}
                  onChange={(e) => setNewEmail({ ...newEmail, email: e.target.value })}
                  className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newEmail.email.trim()) return;
                    setDraft({
                      ...draft,
                      contactEmail: draft.contactEmails.length === 0 ? newEmail.email.trim() : draft.contactEmail,
                      contactEmails: [
                        ...draft.contactEmails,
                        {
                          id: `em-${Date.now()}`,
                          label: newEmail.label.trim() || 'Correo',
                          email: newEmail.email.trim(),
                          active: true,
                        },
                      ],
                    });
                    setNewEmail({ label: '', email: '' });
                  }}
                  className="px-3 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white rounded-lg text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {draft.contactEmails.map((em, idx) => (
                  <div
                    key={em.id}
                    className="flex items-center justify-between gap-2 p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-bold text-[#0F1014]">{em.label}: </span>
                      <span className="text-gray-600">{em.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...draft.contactEmails];
                          next[idx] = { ...next[idx], active: !next[idx].active };
                          setDraft({ ...draft, contactEmails: next });
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          em.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {em.active ? 'Activo' : 'Oculto'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            contactEmails: draft.contactEmails.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Custom Links & Social Networks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Links */}
            <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-600">
                Enlaces de Interés ({draft.contactLinks.length})
              </h4>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Título (ej. Agendar Cita)"
                  value={newLink.label}
                  onChange={(e) => setNewLink({ ...newLink, label: e.target.value })}
                  className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={newLink.url}
                  onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                  className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newLink.url.trim()) return;
                    setDraft({
                      ...draft,
                      contactLinks: [
                        ...draft.contactLinks,
                        {
                          id: `lk-${Date.now()}`,
                          label: newLink.label.trim() || 'Enlace',
                          url: newLink.url.trim(),
                          active: true,
                        },
                      ],
                    });
                    setNewLink({ label: '', url: '' });
                  }}
                  className="px-3 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white rounded-lg text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {draft.contactLinks.map((lk, idx) => (
                  <div
                    key={lk.id}
                    className="flex items-center justify-between gap-2 p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-bold text-[#0F1014]">{lk.label}: </span>
                      <span className="text-gray-500">{lk.url}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...draft.contactLinks];
                          next[idx] = { ...next[idx], active: !next[idx].active };
                          setDraft({ ...draft, contactLinks: next });
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          lk.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {lk.active ? 'Activo' : 'Oculto'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            contactLinks: draft.contactLinks.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Social Networks */}
            <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-600">
                Redes Sociales ({draft.socialLinks.length})
              </h4>
              <div className="flex flex-wrap gap-2">
                <select
                  value={newSocial.platform}
                  onChange={(e) => {
                    const p = e.target.value as SocialPlatform;
                    const labels: Record<SocialPlatform, string> = {
                      facebook: 'Facebook',
                      instagram: 'Instagram',
                      linkedin: 'LinkedIn',
                      twitter: 'X / Twitter',
                      tiktok: 'TikTok',
                      youtube: 'YouTube',
                      web: 'Sitio Web',
                    };
                    setNewSocial({ ...newSocial, platform: p, label: labels[p] });
                  }}
                  className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
                >
                  <option value="facebook">Facebook</option>
                  <option value="instagram">Instagram</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="twitter">X / Twitter</option>
                  <option value="tiktok">TikTok</option>
                  <option value="youtube">YouTube</option>
                  <option value="web">Sitio Web</option>
                </select>
                <input
                  type="url"
                  placeholder="https://instagram.com/tuempresa"
                  value={newSocial.url}
                  onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
                  className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newSocial.url.trim()) return;
                    setDraft({
                      ...draft,
                      socialLinks: [
                        ...draft.socialLinks,
                        {
                          id: `soc-${Date.now()}`,
                          platform: newSocial.platform,
                          label: newSocial.label,
                          url: newSocial.url.trim(),
                          active: true,
                        },
                      ],
                    });
                    setNewSocial({ ...newSocial, url: '' });
                  }}
                  className="px-3 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white rounded-lg text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {draft.socialLinks.map((soc, idx) => (
                  <div
                    key={soc.id}
                    className="flex items-center justify-between gap-2 p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-bold text-[#0F1014]">{soc.label}: </span>
                      <span className="text-gray-500">{soc.url}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...draft.socialLinks];
                          next[idx] = { ...next[idx], active: !next[idx].active };
                          setDraft({ ...draft, socialLinks: next });
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          soc.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {soc.active ? 'Activa' : 'Oculta'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            socialLinks: draft.socialLinks.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. HOW IT WORKS + DUAL CTA */}
      {section === 'how_cta' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">Sección "Cómo Funciona el Traspaso"</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                value={draft.howItWorksBadge}
                onChange={(e) => setDraft({ ...draft, howItWorksBadge: e.target.value })}
                placeholder="Insignia superior"
                className="text-xs border border-gray-300 rounded-lg p-2.5"
              />
              <input
                type="text"
                value={draft.howItWorksTitle}
                onChange={(e) => setDraft({ ...draft, howItWorksTitle: e.target.value })}
                placeholder="Título principal"
                className="text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <textarea
              rows={2}
              value={draft.howItWorksSubtitle}
              onChange={(e) => setDraft({ ...draft, howItWorksSubtitle: e.target.value })}
              className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.howItWorksSteps.map((step, idx) => (
                <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#F6710C]">Tarjeta Paso {step.num}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...draft.howItWorksSteps];
                        next[idx] = { ...next[idx], active: next[idx].active === false };
                        setDraft({ ...draft, howItWorksSteps: next });
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        step.active !== false
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {step.active !== false ? 'Visible' : 'Oculta'}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) => {
                      const next = [...draft.howItWorksSteps];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setDraft({ ...draft, howItWorksSteps: next });
                    }}
                    className="w-full text-xs font-semibold border border-gray-300 rounded-lg p-2 bg-white"
                  />
                  <textarea
                    rows={3}
                    value={step.desc}
                    onChange={(e) => {
                      const next = [...draft.howItWorksSteps];
                      next[idx] = { ...next[idx], desc: e.target.value };
                      setDraft({ ...draft, howItWorksSteps: next });
                    }}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-gray-100">
              <input
                type="text"
                value={draft.howItWorksBannerTitle}
                onChange={(e) => setDraft({ ...draft, howItWorksBannerTitle: e.target.value })}
                placeholder="Título banner legal"
                className="text-xs border border-gray-300 rounded-lg p-2.5"
              />
              <input
                type="text"
                value={draft.howItWorksBannerDesc}
                onChange={(e) => setDraft({ ...draft, howItWorksBannerDesc: e.target.value })}
                placeholder="Descripción banner legal"
                className="text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Buyer CTA */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
              <h3 className="text-sm font-bold text-[#0F1014]">Tarjeta CTA: Comprador</h3>
              <input
                type="text"
                value={draft.dualCta.buyerBadge}
                onChange={(e) =>
                  setDraft({ ...draft, dualCta: { ...draft.dualCta, buyerBadge: e.target.value } })
                }
                className="w-full text-xs border border-gray-300 rounded-lg p-2"
              />
              <input
                type="text"
                value={draft.dualCta.buyerTitle}
                onChange={(e) =>
                  setDraft({ ...draft, dualCta: { ...draft.dualCta, buyerTitle: e.target.value } })
                }
                className="w-full text-xs font-semibold border border-gray-300 rounded-lg p-2"
              />
              <textarea
                rows={2}
                value={draft.dualCta.buyerDesc}
                onChange={(e) =>
                  setDraft({ ...draft, dualCta: { ...draft.dualCta, buyerDesc: e.target.value } })
                }
                className="w-full text-xs border border-gray-300 rounded-lg p-2"
              />
              <textarea
                rows={3}
                value={draft.dualCta.buyerBullets.join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    dualCta: {
                      ...draft.dualCta,
                      buyerBullets: e.target.value.split('\n').filter((b) => b.trim()),
                    },
                  })
                }
                className="w-full text-xs border border-gray-300 rounded-lg p-2"
              />
              <input
                type="text"
                value={draft.dualCta.buyerButton}
                onChange={(e) =>
                  setDraft({ ...draft, dualCta: { ...draft.dualCta, buyerButton: e.target.value } })
                }
                placeholder="Texto del botón"
                className="w-full text-xs border border-gray-300 rounded-lg p-2 font-bold text-[#F6710C]"
              />
            </div>

            {/* Seller CTA */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
              <h3 className="text-sm font-bold text-[#0F1014]">Tarjeta CTA: Vendedor</h3>
              <input
                type="text"
                value={draft.dualCta.sellerBadge}
                onChange={(e) =>
                  setDraft({ ...draft, dualCta: { ...draft.dualCta, sellerBadge: e.target.value } })
                }
                className="w-full text-xs border border-gray-300 rounded-lg p-2"
              />
              <input
                type="text"
                value={draft.dualCta.sellerTitle}
                onChange={(e) =>
                  setDraft({ ...draft, dualCta: { ...draft.dualCta, sellerTitle: e.target.value } })
                }
                className="w-full text-xs font-semibold border border-gray-300 rounded-lg p-2"
              />
              <textarea
                rows={2}
                value={draft.dualCta.sellerDesc}
                onChange={(e) =>
                  setDraft({ ...draft, dualCta: { ...draft.dualCta, sellerDesc: e.target.value } })
                }
                className="w-full text-xs border border-gray-300 rounded-lg p-2"
              />
              <textarea
                rows={3}
                value={draft.dualCta.sellerBullets.join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    dualCta: {
                      ...draft.dualCta,
                      sellerBullets: e.target.value.split('\n').filter((b) => b.trim()),
                    },
                  })
                }
                className="w-full text-xs border border-gray-300 rounded-lg p-2"
              />
              <input
                type="text"
                value={draft.dualCta.sellerButton}
                onChange={(e) =>
                  setDraft({ ...draft, dualCta: { ...draft.dualCta, sellerButton: e.target.value } })
                }
                placeholder="Texto del botón"
                className="w-full text-xs border border-gray-300 rounded-lg p-2 font-bold"
              />
            </div>
          </div>
        </div>
      )}

      {/* 6. METRICS & TESTIMONIALS */}
      {section === 'testimonials' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F1014]">
                Tarjetas de Métricas / Indicadores Públicos ({draft.platformMetrics.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    platformMetrics: [
                      ...draft.platformMetrics,
                      { value: '100%', label: 'Nuevo Indicador', desc: 'Descripción breve', active: true },
                    ],
                  })
                }
                className="px-3 py-1.5 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Agregar Tarjeta
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {draft.platformMetrics.map((m, idx) => (
                <div key={idx} className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...draft.platformMetrics];
                        next[idx] = { ...next[idx], active: next[idx].active === false };
                        setDraft({ ...draft, platformMetrics: next });
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        m.active !== false
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {m.active !== false ? 'Activa' : 'Oculta'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          platformMetrics: draft.platformMetrics.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={m.value}
                    onChange={(e) => {
                      const next = [...draft.platformMetrics];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setDraft({ ...draft, platformMetrics: next });
                    }}
                    className="w-full text-sm font-black font-mono text-[#F6710C] border border-gray-300 rounded-lg p-1.5 bg-white"
                  />
                  <input
                    type="text"
                    value={m.label}
                    onChange={(e) => {
                      const next = [...draft.platformMetrics];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setDraft({ ...draft, platformMetrics: next });
                    }}
                    className="w-full text-xs font-bold border border-gray-300 rounded-lg p-1.5 bg-white"
                  />
                  <input
                    type="text"
                    value={m.desc}
                    onChange={(e) => {
                      const next = [...draft.platformMetrics];
                      next[idx] = { ...next[idx], desc: e.target.value };
                      setDraft({ ...draft, platformMetrics: next });
                    }}
                    className="w-full text-[11px] border border-gray-300 rounded-lg p-1.5 bg-white"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">Testimonios ({testimonials.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
              <input
                type="text"
                placeholder="Nombre"
                value={newTest.name}
                onChange={(e) => setNewTest({ ...newTest, name: e.target.value })}
                className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <input
                type="text"
                placeholder="Cargo / Rol"
                value={newTest.role}
                onChange={(e) => setNewTest({ ...newTest, role: e.target.value })}
                className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <input
                type="text"
                placeholder="Ciudad"
                value={newTest.city}
                onChange={(e) => setNewTest({ ...newTest, city: e.target.value })}
                className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <input
                type="text"
                placeholder="Resultado obtenido"
                value={newTest.outcome}
                onChange={(e) => setNewTest({ ...newTest, outcome: e.target.value })}
                className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <textarea
                rows={2}
                placeholder="Testimonio..."
                value={newTest.quote}
                onChange={(e) => setNewTest({ ...newTest, quote: e.target.value })}
                className="md:col-span-2 text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newTest.name.trim() || !newTest.quote.trim()) return;
                  await onSaveTestimonial({
                    ...newTest,
                    active: true,
                    sortOrder: testimonials.length + 1,
                  });
                  setNewTest({ name: '', role: '', city: '', quote: '', outcome: '' });
                  showMsg('ok', 'Testimonio agregado.');
                }}
                className="md:col-span-2 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Agregar Testimonio
              </button>
            </div>

            <div className="space-y-2">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#0F1014]">
                      {t.name} <span className="font-normal text-gray-500">· {t.city}</span>
                    </div>
                    <p className="text-gray-600 italic mt-0.5">"{t.quote}"</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSaveTestimonial({ ...t, active: !t.active })}
                      className={`px-2 py-1 rounded text-[10px] font-bold ${
                        t.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {t.active ? 'Activo' : 'Oculto'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTestimonial(t.id)}
                      className="text-gray-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. SUPABASE STORAGE MEDIA LIBRARY */}
      {section === 'media' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#0F1014]">
                Biblioteca de Fotografías (Supabase Storage)
              </h3>
              <p className="text-xs text-gray-500">
                Administra todas las imágenes subidas al bucket <code className="font-mono">traspasos-media</code> y asígnalas con un clic.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={refreshMedia}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingMedia ? 'animate-spin' : ''}`} />
                Actualizar
              </button>
              <label className="px-3.5 py-2 bg-[#F6710C] hover:bg-[#e06206] text-white text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                {uploadingKey === 'lib' ? 'Subiendo...' : 'Subir Fotografía'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    handleDirectUpload(e, 'cms', 'lib', () => {
                      refreshMedia();
                    })
                  }
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {loadingMedia ? (
            <div className="py-12 text-center text-xs text-gray-500">
              Cargando fotografías desde Supabase Storage...
            </div>
          ) : mediaFiles.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              Aún no hay imágenes subidas en Supabase Storage. Sube tu primera fotografía arriba.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {mediaFiles.map((item) => (
                <div
                  key={item.path}
                  className="rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex flex-col"
                >
                  <div className="aspect-[16/10] bg-[#0F1014] relative">
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 bg-black/75 text-white text-[10px] font-mono px-1.5 py-0.5 rounded">
                      {item.folder}
                    </span>
                  </div>
                  <div className="p-2.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="text-[11px] font-mono text-gray-600 truncate" title={item.name}>
                      {item.name}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setDraft((prev) => ({ ...prev, heroImageUrl: item.url }));
                          showMsg('ok', 'Asignada como Foto Principal. Guarda Cambios para publicar.');
                        }}
                        className="px-2 py-1 bg-[#0F1014] text-white text-[10px] font-bold rounded hover:bg-[#F6710C]"
                      >
                        Usar en Hero
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraft((prev) => ({ ...prev, logoUrl: item.url }));
                          showMsg('ok', 'Asignada como Logo. Guarda Cambios para publicar.');
                        }}
                        className="px-2 py-1 bg-white border border-gray-300 text-gray-700 text-[10px] font-bold rounded hover:bg-gray-100"
                      >
                        Usar Logo
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await deleteMediaFile(item.path);
                          if (res.error) {
                            showMsg('err', res.error);
                          } else {
                            setMediaFiles((prev) => prev.filter((m) => m.path !== item.path));
                            showMsg('ok', 'Archivo eliminado de Supabase Storage.');
                          }
                        }}
                        className="p-1 text-red-500 hover:bg-red-50 rounded ml-auto"
                        title="Eliminar de Supabase"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 8. FAQ, GUIDES & LEGAL */}
      {section === 'legal' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">Preguntas Frecuentes ({faqs.length})</h3>
            <div className="space-y-2 bg-gray-50 p-4 rounded-xl border border-gray-200">
              <input
                type="text"
                placeholder="Nueva pregunta frecuente..."
                value={newFaq.question}
                onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <textarea
                rows={2}
                placeholder="Respuesta detallada..."
                value={newFaq.answer}
                onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
                  await onSaveFaq({ ...newFaq, active: true, sortOrder: faqs.length + 1 });
                  setNewFaq({ question: '', answer: '' });
                  showMsg('ok', 'Pregunta agregada.');
                }}
                className="px-4 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Agregar FAQ
              </button>
            </div>
            <div className="space-y-2">
              {faqs.map((f) => (
                <div
                  key={f.id}
                  className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#0F1014]">{f.question}</div>
                    <p className="text-gray-600 mt-0.5">{f.answer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteFaq(f.id)}
                    className="text-gray-400 hover:text-red-600 p-1 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">Guías y Artículos ({guides.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 bg-gray-50 p-4 rounded-xl border border-gray-200">
              <input
                type="text"
                placeholder="Título de guía"
                value={newGuide.title}
                onChange={(e) => setNewGuide({ ...newGuide, title: e.target.value })}
                className="md:col-span-2 text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <input
                type="text"
                placeholder="Categoría"
                value={newGuide.category}
                onChange={(e) => setNewGuide({ ...newGuide, category: e.target.value })}
                className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <textarea
                rows={2}
                placeholder="Resumen..."
                value={newGuide.summary}
                onChange={(e) => setNewGuide({ ...newGuide, summary: e.target.value })}
                className="md:col-span-3 text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <textarea
                rows={3}
                placeholder="Contenido completo..."
                value={newGuide.content}
                onChange={(e) => setNewGuide({ ...newGuide, content: e.target.value })}
                className="md:col-span-3 text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newGuide.title.trim() || !newGuide.summary.trim()) return;
                  await onSaveGuide({ ...newGuide, active: true, sortOrder: guides.length + 1 });
                  setNewGuide({
                    title: '',
                    category: 'Finanzas & M&A',
                    readTime: '5 min lectura',
                    summary: '',
                    content: '',
                  });
                  showMsg('ok', 'Guía publicada.');
                }}
                className="px-4 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Publicar Guía
              </button>
            </div>
            <div className="space-y-2">
              {guides.map((g) => (
                <div
                  key={g.id}
                  className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#0F1014]">{g.title}</div>
                    <p className="text-gray-600 mt-0.5">{g.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteGuide(g.id)}
                    className="text-gray-400 hover:text-red-600 p-1 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">Textos Legales (LFPDPPP y Términos)</h3>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Aviso de Privacidad</label>
              <textarea
                rows={6}
                value={draft.privacyPolicy}
                onChange={(e) => setDraft({ ...draft, privacyPolicy: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Términos y Condiciones</label>
              <textarea
                rows={6}
                value={draft.termsOfService}
                onChange={(e) => setDraft({ ...draft, termsOfService: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* FORMULARIOS TRADIA (Clasificados, Buscador de Negocios, Traspaso) */}
      {/* ================================================================== */}
      {section === 'forms' && (() => {
        const fc = draft.formsConfig || DEFAULT_FORMS_CONFIG;
        const updateFc = (patch: Partial<typeof fc>) =>
          setDraft((prev) => ({
            ...prev,
            formsConfig: { ...(prev.formsConfig || DEFAULT_FORMS_CONFIG), ...patch },
          }));

        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
              <div>
                <h3 className="text-sm font-bold text-[#0F1014]">
                  Configuración de Formularios Tradia (Clasificados, Buscador y Traspaso)
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Activa o desactiva cada formulario, actualiza el número de WhatsApp receptor y edita precios de paquetes en tiempo real.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { key: 'enabled' as const, label: 'Módulo de Formularios' },
                  { key: 'enableClasificados' as const, label: '1. Clasificados' },
                  { key: 'enableBuscador' as const, label: '2. Buscador de Negocios' },
                  { key: 'enableTraspaso' as const, label: '3. Publica tu Traspaso' },
                ].map((item) => {
                  const isOn = fc[item.key] !== false;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => updateFc({ [item.key]: !isOn })}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                        isOn
                          ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                          : 'bg-gray-50 border-gray-200 text-gray-500'
                      }`}
                    >
                      <span className="text-xs font-bold">{item.label}</span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                          isOn ? 'bg-emerald-600 text-white' : 'bg-gray-300 text-gray-700'
                        }`}
                      >
                        {isOn ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    WhatsApp Receptor (solo dígitos con código país)
                  </label>
                  <input
                    type="text"
                    value={fc.whatsappNumber}
                    onChange={(e) => updateFc({ whatsappNumber: e.target.value })}
                    placeholder="524421180494"
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Teléfono Visible en Textos de Ayuda
                  </label>
                  <input
                    type="text"
                    value={fc.whatsappDisplay}
                    onChange={(e) => updateFc({ whatsappDisplay: e.target.value })}
                    placeholder="442 118 0494"
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Título Encabezado de Formularios
                  </label>
                  <input
                    type="text"
                    value={fc.headerTitle}
                    onChange={(e) => updateFc({ headerTitle: e.target.value })}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Nota de Alianza / Pie de Formulario
                  </label>
                  <input
                    type="text"
                    value={fc.allianceNote}
                    onChange={(e) => updateFc({ allianceNote: e.target.value })}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Subtítulo descriptivo de la sección Formularios
                </label>
                <textarea
                  rows={2}
                  value={fc.headerSubtitle}
                  onChange={(e) => updateFc({ headerSubtitle: e.target.value })}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Costo Servicio "Buscador de Negocios" (MXN)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={fc.buscadorServicePriceMxn}
                    onChange={(e) =>
                      updateFc({ buscadorServicePriceMxn: Number(e.target.value) || 0 })
                    }
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Costo "Publicación Adicional" (MXN)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={fc.extraListingPriceMxn}
                    onChange={(e) =>
                      updateFc({ extraListingPriceMxn: Number(e.target.value) || 0 })
                    }
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                  />
                </div>
              </div>
            </div>

            {/* Paquetes de Publicación ($99, $199, $399) */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#0F1014]">
                  Paquetes de Publicación en Formularios
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Edita nombres, precios y descripciones de los paquetes mostrados en Clasificados, Buscador y Traspaso.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(fc.packages || DEFAULT_FORMS_CONFIG.packages).map((pkg, idx) => (
                  <div
                    key={pkg.id}
                    className="p-4 rounded-xl border border-gray-200 bg-gray-50 space-y-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#0F1014]">Paquete #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = fc.packages.map((p) =>
                            p.id === pkg.id ? { ...p, active: !p.active } : p
                          );
                          updateFc({ packages: updated });
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          pkg.active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {pkg.active ? 'Activo' : 'Oculto'}
                      </button>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 mb-1">Nombre</label>
                      <input
                        type="text"
                        value={pkg.name}
                        onChange={(e) => {
                          const updated = fc.packages.map((p) =>
                            p.id === pkg.id ? { ...p, name: e.target.value } : p
                          );
                          updateFc({ packages: updated });
                        }}
                        className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                        Precio (MXN)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={pkg.priceMxn}
                        onChange={(e) => {
                          const updated = fc.packages.map((p) =>
                            p.id === pkg.id ? { ...p, priceMxn: Number(e.target.value) || 0 } : p
                          );
                          updateFc({ packages: updated });
                        }}
                        className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                        Descripción
                      </label>
                      <textarea
                        rows={2}
                        value={pkg.description}
                        onChange={(e) => {
                          const updated = fc.packages.map((p) =>
                            p.id === pkg.id ? { ...p, description: e.target.value } : p
                          );
                          updateFc({ packages: updated });
                        }}
                        className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
