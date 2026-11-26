import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import {
  FaqItem,
  GuideItem,
  SiteSettings,
  TestimonialItem,
} from '../types/traspaso';
import { uploadMediaFile } from '../lib/supabase';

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
  const [section, setSection] = useState<
    'brand' | 'hero' | 'how' | 'cta' | 'testimonials' | 'legal'
  >('brand');
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // New Testimonial form
  const [newTest, setNewTest] = useState({ name: '', role: '', city: '', quote: '', outcome: '' });
  // New FAQ form
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });
  // New Guide form
  const [newGuide, setNewGuide] = useState({
    title: '',
    category: 'Finanzas & M&A',
    readTime: '5 min lectura',
    summary: '',
    content: '',
  });

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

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

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'heroImageUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    const res = await uploadMediaFile(file, 'cms');
    setUploadingField(null);
    if (res.error) {
      showMsg('err', res.error);
    } else if (res.url) {
      setDraft((prev) => ({ ...prev, [field]: res.url! }));
      showMsg('ok', 'Imagen subida. Presiona "Guardar Cambios" para aplicarla.');
    }
    e.target.value = '';
  };

  const subTabs = [
    { id: 'brand', label: 'Identidad y Contacto', icon: Globe },
    { id: 'hero', label: 'Portada (Hero)', icon: Layout },
    { id: 'how', label: 'Cómo Funciona', icon: ListChecks },
    { id: 'cta', label: 'Bloques CTA', icon: Megaphone },
    { id: 'testimonials', label: 'Métricas y Testimonios', icon: MessageSquareQuote },
    { id: 'legal', label: 'FAQ, Guías y Legal', icon: Scale },
  ] as const;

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
          onClick={handleSaveSettings}
          disabled={saving}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-[#F6710C] hover:bg-[#e06206] disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-sm shrink-0"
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
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 1. BRAND & CONTACT */}
      {section === 'brand' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#0F1014]">Identidad Corporativa, Logo y Footer</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre Comercial</label>
              <input
                type="text"
                value={draft.brandName}
                onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">URL del Logotipo</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draft.logoUrl}
                  onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
                  className="flex-1 text-xs border border-gray-300 rounded-lg p-2.5"
                />
                <label className="px-3 py-2 bg-[#0F1014] text-white text-xs font-bold rounded-lg cursor-pointer hover:bg-[#F6710C] flex items-center gap-1 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingField === 'logoUrl' ? '...' : 'Subir'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleImageUpload(e, 'logoUrl')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Teléfono visible</label>
              <input
                type="text"
                value={draft.contactPhone}
                onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">WhatsApp Principal (sin +, con lada)</label>
              <input
                type="text"
                value={draft.whatsappNumber}
                onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Correo de Contacto</label>
              <input
                type="email"
                value={draft.contactEmail}
                onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Dirección de Oficinas</label>
              <input
                type="text"
                value={draft.officeAddress}
                onChange={(e) => setDraft({ ...draft, officeAddress: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Descripción en Pie de Página</label>
            <textarea
              rows={2}
              value={draft.footerBio}
              onChange={(e) => setDraft({ ...draft, footerBio: e.target.value })}
              className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Deslinde Legal en Footer</label>
            <textarea
              rows={2}
              value={draft.footerDisclaimer}
              onChange={(e) => setDraft({ ...draft, footerDisclaimer: e.target.value })}
              className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
            />
          </div>
        </div>
      )}

      {/* 2. HERO SECTION */}
      {section === 'hero' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#0F1014]">Contenido de Portada (Hero)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Distintivo superior</label>
              <input
                type="text"
                value={draft.heroBadge}
                onChange={(e) => setDraft({ ...draft, heroBadge: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Texto auxiliar superior</label>
              <input
                type="text"
                value={draft.heroSubBadge}
                onChange={(e) => setDraft({ ...draft, heroSubBadge: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Titular Línea 1</label>
              <input
                type="text"
                value={draft.heroTitleLine1}
                onChange={(e) => setDraft({ ...draft, heroTitleLine1: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Texto resaltado (#F6710C)</label>
              <input
                type="text"
                value={draft.heroTitleHighlight}
                onChange={(e) => setDraft({ ...draft, heroTitleHighlight: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Titular cierre Línea 2</label>
              <input
                type="text"
                value={draft.heroTitleLine2}
                onChange={(e) => setDraft({ ...draft, heroTitleLine2: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Subtítulo descriptivo</label>
            <textarea
              rows={2}
              value={draft.heroSubtitle}
              onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
              className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Imagen de fondo del Hero</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={draft.heroImageUrl}
                onChange={(e) => setDraft({ ...draft, heroImageUrl: e.target.value })}
                className="flex-1 text-xs border border-gray-300 rounded-lg p-2.5"
              />
              <label className="px-3 py-2 bg-[#0F1014] text-white text-xs font-bold rounded-lg cursor-pointer hover:bg-[#F6710C] flex items-center gap-1 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {uploadingField === 'heroImageUrl' ? '...' : 'Subir Imagen'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleImageUpload(e, 'heroImageUrl')}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">4 Puntos de Confianza bajo el buscador</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {draft.heroTrustPoints.map((pt, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={pt}
                  onChange={(e) => {
                    const next = [...draft.heroTrustPoints];
                    next[idx] = e.target.value;
                    setDraft({ ...draft, heroTrustPoints: next });
                  }}
                  className="text-xs border border-gray-300 rounded-lg p-2"
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. HOW IT WORKS */}
      {section === 'how' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#0F1014]">Sección "Cómo Funciona el Traspaso Seguro"</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Etiqueta superior</label>
              <input
                type="text"
                value={draft.howItWorksBadge}
                onChange={(e) => setDraft({ ...draft, howItWorksBadge: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Título de la sección</label>
              <input
                type="text"
                value={draft.howItWorksTitle}
                onChange={(e) => setDraft({ ...draft, howItWorksTitle: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Subtítulo</label>
            <textarea
              rows={2}
              value={draft.howItWorksSubtitle}
              onChange={(e) => setDraft({ ...draft, howItWorksSubtitle: e.target.value })}
              className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {draft.howItWorksSteps.map((st, idx) => (
              <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
                <div className="text-xs font-extrabold text-[#F6710C]">Paso {st.num}</div>
                <input
                  type="text"
                  value={st.title}
                  onChange={(e) => {
                    const next = [...draft.howItWorksSteps];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setDraft({ ...draft, howItWorksSteps: next });
                  }}
                  className="w-full text-xs font-bold border border-gray-300 rounded-lg p-2 bg-white"
                />
                <textarea
                  rows={3}
                  value={st.desc}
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
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Título del Banner Notarial</label>
              <input
                type="text"
                value={draft.howItWorksBannerTitle}
                onChange={(e) => setDraft({ ...draft, howItWorksBannerTitle: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Descripción del Banner Notarial</label>
              <input
                type="text"
                value={draft.howItWorksBannerDesc}
                onChange={(e) => setDraft({ ...draft, howItWorksBannerDesc: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. DUAL CTA */}
      {section === 'cta' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#0F1014]">Bloque Comprador ("Busco negocio")</h3>
            <input
              type="text"
              value={draft.dualCta.buyerBadge}
              onChange={(e) =>
                setDraft({ ...draft, dualCta: { ...draft.dualCta, buyerBadge: e.target.value } })
              }
              placeholder="Etiqueta"
              className="w-full text-xs border border-gray-300 rounded-lg p-2"
            />
            <input
              type="text"
              value={draft.dualCta.buyerTitle}
              onChange={(e) =>
                setDraft({ ...draft, dualCta: { ...draft.dualCta, buyerTitle: e.target.value } })
              }
              placeholder="Título"
              className="w-full text-xs font-bold border border-gray-300 rounded-lg p-2"
            />
            <textarea
              rows={3}
              value={draft.dualCta.buyerDesc}
              onChange={(e) =>
                setDraft({ ...draft, dualCta: { ...draft.dualCta, buyerDesc: e.target.value } })
              }
              className="w-full text-xs border border-gray-300 rounded-lg p-2"
            />
            <label className="block text-xs font-semibold text-gray-600">Beneficios (1 por línea)</label>
            <textarea
              rows={3}
              value={draft.dualCta.buyerBullets.join('\n')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  dualCta: {
                    ...draft.dualCta,
                    buyerBullets: e.target.value.split('\n').filter(Boolean),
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
              placeholder="Texto botón"
              className="w-full text-xs border border-gray-300 rounded-lg p-2"
            />
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#0F1014]">Bloque Vendedor ("Quiero traspasar")</h3>
            <input
              type="text"
              value={draft.dualCta.sellerBadge}
              onChange={(e) =>
                setDraft({ ...draft, dualCta: { ...draft.dualCta, sellerBadge: e.target.value } })
              }
              placeholder="Etiqueta"
              className="w-full text-xs border border-gray-300 rounded-lg p-2"
            />
            <input
              type="text"
              value={draft.dualCta.sellerTitle}
              onChange={(e) =>
                setDraft({ ...draft, dualCta: { ...draft.dualCta, sellerTitle: e.target.value } })
              }
              placeholder="Título"
              className="w-full text-xs font-bold border border-gray-300 rounded-lg p-2"
            />
            <textarea
              rows={3}
              value={draft.dualCta.sellerDesc}
              onChange={(e) =>
                setDraft({ ...draft, dualCta: { ...draft.dualCta, sellerDesc: e.target.value } })
              }
              className="w-full text-xs border border-gray-300 rounded-lg p-2"
            />
            <label className="block text-xs font-semibold text-gray-600">Beneficios (1 por línea)</label>
            <textarea
              rows={3}
              value={draft.dualCta.sellerBullets.join('\n')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  dualCta: {
                    ...draft.dualCta,
                    sellerBullets: e.target.value.split('\n').filter(Boolean),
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
              placeholder="Texto botón"
              className="w-full text-xs border border-gray-300 rounded-lg p-2"
            />
          </div>
        </div>
      )}

      {/* 5. METRICS & TESTIMONIALS */}
      {section === 'testimonials' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">4 Métricas de Impacto de la Plataforma</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {draft.platformMetrics.map((m, idx) => (
                <div key={idx} className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-2">
                  <input
                    type="text"
                    value={m.value}
                    onChange={(e) => {
                      const next = [...draft.platformMetrics];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setDraft({ ...draft, platformMetrics: next });
                    }}
                    placeholder="Ej. +1,480"
                    className="w-full text-sm font-extrabold font-mono text-[#F6710C] border border-gray-300 rounded-lg p-1.5 bg-white"
                  />
                  <input
                    type="text"
                    value={m.label}
                    onChange={(e) => {
                      const next = [...draft.platformMetrics];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setDraft({ ...draft, platformMetrics: next });
                    }}
                    className="w-full text-xs font-semibold border border-gray-300 rounded-lg p-1.5 bg-white"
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

          {/* Testimonials CRUD */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">
              Testimonios de Clientes ({testimonials.length})
            </h3>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
              <div className="text-xs font-bold text-gray-800">Agregar Nuevo Testimonio</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Nombre completo"
                  value={newTest.name}
                  onChange={(e) => setNewTest({ ...newTest, name: e.target.value })}
                  className="text-xs border border-gray-300 rounded-lg p-2 bg-white"
                />
                <input
                  type="text"
                  placeholder="Cargo / Giro"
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
              </div>
              <input
                type="text"
                placeholder="Resultado concreto (ej. Traspasado en $1.8M en 30 días)"
                value={newTest.outcome}
                onChange={(e) => setNewTest({ ...newTest, outcome: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <textarea
                rows={2}
                placeholder="Testimonio textual del cliente..."
                value={newTest.quote}
                onChange={(e) => setNewTest({ ...newTest, quote: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newTest.name.trim() || !newTest.quote.trim()) return;
                  try {
                    await onSaveTestimonial({
                      ...newTest,
                      active: true,
                      sortOrder: testimonials.length + 1,
                    });
                    setNewTest({ name: '', role: '', city: '', quote: '', outcome: '' });
                    showMsg('ok', 'Testimonio agregado correctamente.');
                  } catch (err: any) {
                    showMsg('err', err?.message || 'Error al agregar testimonio.');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" /> Publicar Testimonio
              </button>
            </div>

            <div className="divide-y divide-gray-100">
              {testimonials.map((t) => (
                <div key={t.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                  <div>
                    <div className="font-bold text-gray-900">
                      {t.name} <span className="font-normal text-gray-500">· {t.role} ({t.city})</span>
                    </div>
                    <p className="text-gray-600 italic mt-1">"{t.quote}"</p>
                    <div className="text-emerald-700 font-semibold mt-1">{t.outcome}</div>
                  </div>
                  <button
                    onClick={() => onDeleteTestimonial(t.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg border border-gray-200 shrink-0"
                    title="Eliminar testimonio"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. LEGAL, FAQ & GUIDES */}
      {section === 'legal' && (
        <div className="space-y-6">
          {/* Privacy & Terms */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">Aviso de Privacidad (LFPDPPP) y Términos</h3>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Aviso de Privacidad Integral</label>
              <textarea
                rows={5}
                value={draft.privacyPolicy}
                onChange={(e) => setDraft({ ...draft, privacyPolicy: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5 leading-relaxed"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Términos, Condiciones y Deslinde</label>
              <textarea
                rows={5}
                value={draft.termsOfService}
                onChange={(e) => setDraft({ ...draft, termsOfService: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5 leading-relaxed"
              />
            </div>
          </div>

          {/* FAQs CRUD */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">Preguntas Frecuentes ({faqs.length})</h3>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
              <input
                type="text"
                placeholder="Nueva pregunta..."
                value={newFaq.question}
                onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <textarea
                rows={2}
                placeholder="Respuesta clara y completa..."
                value={newFaq.answer}
                onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
                  try {
                    await onSaveFaq({ ...newFaq, active: true, sortOrder: faqs.length + 1 });
                    setNewFaq({ question: '', answer: '' });
                    showMsg('ok', 'Pregunta agregada al FAQ.');
                  } catch (err: any) {
                    showMsg('err', err?.message || 'Error al guardar FAQ.');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" /> Añadir Pregunta
              </button>
            </div>
            <div className="divide-y divide-gray-100">
              {faqs.map((f) => (
                <div key={f.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                  <div>
                    <div className="font-bold text-gray-900">{f.question}</div>
                    <p className="text-gray-600 mt-1">{f.answer}</p>
                  </div>
                  <button
                    onClick={() => onDeleteFaq(f.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg border border-gray-200 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Guides CRUD */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F1014]">Guías y Artículos del Blog ({guides.length})</h3>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Título del artículo"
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
              </div>
              <input
                type="text"
                placeholder="Resumen corto"
                value={newGuide.summary}
                onChange={(e) => setNewGuide({ ...newGuide, summary: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <textarea
                rows={3}
                placeholder="Contenido completo del artículo o guía..."
                value={newGuide.content}
                onChange={(e) => setNewGuide({ ...newGuide, content: e.target.value })}
                className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newGuide.title.trim() || !newGuide.summary.trim()) return;
                  try {
                    await onSaveGuide({ ...newGuide, active: true, sortOrder: guides.length + 1 });
                    setNewGuide({
                      title: '',
                      category: 'Finanzas & M&A',
                      readTime: '5 min lectura',
                      summary: '',
                      content: '',
                    });
                    showMsg('ok', 'Artículo publicado en Guías.');
                  } catch (err: any) {
                    showMsg('err', err?.message || 'Error al guardar guía.');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" /> Publicar Guía
              </button>
            </div>

            <div className="divide-y divide-gray-100">
              {guides.map((g) => (
                <div key={g.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                  <div>
                    <div className="text-[11px] font-bold text-[#F6710C]">{g.category} · {g.readTime}</div>
                    <div className="font-bold text-gray-900">{g.title}</div>
                    <p className="text-gray-600 mt-0.5">{g.summary}</p>
                  </div>
                  <button
                    onClick={() => onDeleteGuide(g.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg border border-gray-200 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
