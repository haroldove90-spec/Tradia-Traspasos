import React, { useState, useEffect, useMemo } from 'react';
import {
  Tag,
  Search,
  Store,
  MessageCircle,
  Copy,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RotateCcw,
  Check,
  ExternalLink,
} from 'lucide-react';
import { FormSubmissionType, SiteSettings } from '../types/traspaso';
import { DEFAULT_FORMS_CONFIG } from '../data/defaultCmsData';

interface TradiaFormsViewProps {
  settings: SiteSettings;
  initialTab?: FormSubmissionType;
  onSubmitForm: (data: {
    formType: FormSubmissionType;
    contactName: string;
    whatsapp: string;
    titleOrBusiness: string;
    zoneOrLocation: string;
    packageSelected: string;
    summaryText: string;
    payload: Record<string, unknown>;
  }) => Promise<{ savedToDb: boolean }>;
}

const CLASIFICADO_TYPES = [
  'Venta de mobiliario',
  'Equipo de cocina industrial',
  'Insumos',
  'Muebles para restaurante',
  'Renta de equipo / alquileres',
  'Otro',
];

const BUSINESS_GIROS = [
  'Restaurante',
  'Cafetería',
  'Bar / restaurante-bar',
  'Marisquería',
  'Franquicia',
  'Autolavado',
  'Alquileres y eventos',
  'Otro giro',
];

const BUDGET_RANGES = [
  'Hasta $100,000 MXN',
  '$100,000 – $500,000 MXN',
  '$500,000 – $1,000,000 MXN',
  '$1,000,000 – $2,500,000 MXN',
  'Más de $2,500,000 MXN',
];

const TRASPASO_INCLUDES_CHIPS = [
  'Mobiliario',
  'Equipo de cocina',
  'Inventario',
  'Licencia de funcionamiento',
  'Licencia de alcohol',
  'Cartera de clientes',
  'Terraza',
];

function digitsOk(phone: string): boolean {
  return phone.replace(/\D/g, '').length >= 10;
}

function formatLine(label: string, value: string): string {
  return value.trim() ? `${label}: ${value.trim()}\n` : '';
}

function formatMoney(val: string): string {
  return val.trim() ? `$${val.trim()} MXN` : '';
}

export const TradiaFormsView: React.FC<TradiaFormsViewProps> = ({
  settings,
  initialTab = 'clasificado',
  onSubmitForm,
}) => {
  const cfg = settings.formsConfig || DEFAULT_FORMS_CONFIG;
  const activePackages = useMemo(
    () => (cfg.packages || DEFAULT_FORMS_CONFIG.packages).filter((p) => p.active !== false),
    [cfg.packages]
  );

  const availableTabs = useMemo(() => {
    const list: { id: FormSubmissionType; label: string; sub: string; icon: React.ComponentType<any> }[] = [];
    if (cfg.enableClasificados !== false) {
      list.push({
        id: 'clasificado',
        label: 'Clasificados',
        sub: 'Mobiliario, equipo e insumos',
        icon: Tag,
      });
    }
    if (cfg.enableBuscador !== false) {
      list.push({
        id: 'buscador',
        label: 'Buscador',
        sub: `Búsqueda de negocios ($${cfg.buscadorServicePriceMxn})`,
        icon: Search,
      });
    }
    if (cfg.enableTraspaso !== false) {
      list.push({
        id: 'traspaso',
        label: 'Traspaso',
        sub: 'Anuncia tu negocio en marcha',
        icon: Store,
      });
    }
    return list;
  }, [cfg]);

  const [activeTab, setActiveTab] = useState<FormSubmissionType>(initialTab);

  useEffect(() => {
    if (availableTabs.some((t) => t.id === initialTab)) {
      setActiveTab(initialTab);
    } else if (availableTabs.length > 0) {
      setActiveTab(availableTabs[0].id);
    }
  }, [initialTab, availableTabs]);

  // Package options for dropdowns
  const packageSelectOptions = useMemo(() => {
    const opts = activePackages.map(
      (p) => `${p.name} — $${p.priceMxn}, ${p.description.replace(/\.$/, '').toLowerCase()}`
    );
    if (cfg.extraListingPriceMxn > 0) {
      opts.push(`Publicación adicional — $${cfg.extraListingPriceMxn}`);
    }
    opts.push('Aún no lo sé, quiero asesoría');
    return opts;
  }, [activePackages, cfg.extraListingPriceMxn]);

  const buscadorPackageOptions = useMemo(
    () => [`Solo el Buscador de Negocios — $${cfg.buscadorServicePriceMxn}`, ...packageSelectOptions],
    [cfg.buscadorServicePriceMxn, packageSelectOptions]
  );

  // ---------- Form 1: Clasificados ----------
  const [cTipo, setCTipo] = useState('');
  const [cPrecio, setCPrecio] = useState('');
  const [cTitulo, setCTitulo] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cZona, setCZona] = useState('');
  const [cFotos, setCFotos] = useState('Sí, las envío por WhatsApp');
  const [cNombre, setCNombre] = useState('');
  const [cTel, setCTel] = useState('');
  const [cPaquete, setCPaquete] = useState(packageSelectOptions[0] || '');

  // ---------- Form 2: Buscador ----------
  const [bNombre, setBNombre] = useState('');
  const [bTel, setBTel] = useState('');
  const [bGiro, setBGiro] = useState('');
  const [bZona, setBZona] = useState('');
  const [bPresupuesto, setBPresupuesto] = useState('');
  const [bLicencia, setBLicencia] = useState('Indiferente');
  const [bPaquete, setBPaquete] = useState(buscadorPackageOptions[0] || '');
  const [bNotas, setBNotas] = useState('');

  // ---------- Form 3: Traspaso ----------
  const [tNombre, setTNombre] = useState('');
  const [tTel, setTTel] = useState('');
  const [tNegocio, setTNegocio] = useState('');
  const [tGiro, setTGiro] = useState('');
  const [tUbicacion, setTUbicacion] = useState('');
  const [tM2, setTM2] = useState('');
  const [tPrecio, setTPrecio] = useState('');
  const [tRenta, setTRenta] = useState('');
  const [tAnios, setTAnios] = useState('');
  const [tPaquete, setTPaquete] = useState(packageSelectOptions[0] || '');
  const [tIncluye, setTIncluye] = useState<string[]>([]);
  const [tDesc, setTDesc] = useState('');

  useEffect(() => {
    if (!cPaquete && packageSelectOptions[0]) setCPaquete(packageSelectOptions[0]);
    if (!tPaquete && packageSelectOptions[0]) setTPaquete(packageSelectOptions[0]);
    if (!bPaquete && buscadorPackageOptions[0]) setBPaquete(buscadorPackageOptions[0]);
  }, [packageSelectOptions, buscadorPackageOptions, cPaquete, tPaquete, bPaquete]);

  // Validation & Result state per tab
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [completed, setCompleted] = useState<
    Partial<Record<FormSubmissionType, { summary: string; waUrl: string; savedToDb: boolean }>>
  >({});

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const cleanWaDigits = (cfg.whatsappNumber || '524421180494').replace(/\D/g, '') || '524421180494';
  const waDisplay = cfg.whatsappDisplay || '442 118 0494';

  const triggerWhatsAppLink = (url: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const toggleChip = (chip: string) => {
    setTIncluye((prev) => (prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip]));
  };

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleCopySummary = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Resumen copiado. Pégalo directamente en WhatsApp.');
    } catch {
      showToast('Selecciona el resumen manualmente para copiarlo.');
    }
  };

  const handleSubmitClasificado = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!cTipo) errs.cTipo = 'Elige el tipo de clasificado.';
    if (!cTitulo.trim()) errs.cTitulo = 'Escribe un título para tu anuncio.';
    if (!cDesc.trim()) errs.cDesc = 'Describe lo que anuncias.';
    if (!cZona.trim()) errs.cZona = 'Indica la zona o ciudad.';
    if (!cNombre.trim()) errs.cNombre = 'Escribe tu nombre.';
    if (!digitsOk(cTel)) errs.cTel = 'Escribe un WhatsApp válido de 10 dígitos.';

    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      showToast('Faltan datos por llenar. Revisa los campos marcados.');
      return;
    }

    const summary =
      'CLASIFICADO — TRADIA\n' +
      formatLine('Tipo', cTipo) +
      formatLine('Título', cTitulo) +
      formatLine('Descripción', cDesc) +
      formatLine('Precio', cPrecio.trim() ? formatMoney(cPrecio) : 'A tratar') +
      formatLine('Zona', cZona) +
      formatLine('Fotos', cFotos) +
      formatLine('Nombre', cNombre) +
      formatLine('WhatsApp', cTel) +
      formatLine('Paquete', cPaquete);

    const waUrl = `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(summary)}`;

    setSubmitting(true);
    try {
      const res = await onSubmitForm({
        formType: 'clasificado',
        contactName: cNombre.trim(),
        whatsapp: cTel.trim(),
        titleOrBusiness: cTitulo.trim(),
        zoneOrLocation: cZona.trim(),
        packageSelected: cPaquete,
        summaryText: summary,
        payload: {
          tipo: cTipo,
          precio: cPrecio.trim() || 'A tratar',
          titulo: cTitulo.trim(),
          descripcion: cDesc.trim(),
          zona: cZona.trim(),
          fotos: cFotos,
          paquete: cPaquete,
        },
      });
      setCompleted((prev) => ({
        ...prev,
        clasificado: { summary, waUrl, savedToDb: res.savedToDb },
      }));
      triggerWhatsAppLink(waUrl);
      showToast('Tu clasificado está listo y enviado a WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitBuscador = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!bNombre.trim()) errs.bNombre = 'Escribe tu nombre.';
    if (!digitsOk(bTel)) errs.bTel = 'Escribe un WhatsApp válido de 10 dígitos.';
    if (!bGiro) errs.bGiro = 'Elige el giro que buscas.';
    if (!bZona.trim()) errs.bZona = 'Indica la zona donde buscas.';
    if (!bPresupuesto) errs.bPresupuesto = 'Elige tu rango de inversión.';

    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      showToast('Faltan datos por llenar. Revisa los campos marcados.');
      return;
    }

    const summary =
      `BUSCADOR DE NEGOCIOS — TRADIA ($${cfg.buscadorServicePriceMxn})\n` +
      formatLine('Nombre', bNombre) +
      formatLine('WhatsApp', bTel) +
      formatLine('Negocio que busca', bGiro) +
      formatLine('Zona de interés', bZona) +
      formatLine('Presupuesto', bPresupuesto) +
      formatLine('Licencia de alcohol', bLicencia) +
      formatLine('Paquete', bPaquete) +
      formatLine('Notas', bNotas);

    const waUrl = `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(summary)}`;

    setSubmitting(true);
    try {
      const res = await onSubmitForm({
        formType: 'buscador',
        contactName: bNombre.trim(),
        whatsapp: bTel.trim(),
        titleOrBusiness: `Busca: ${bGiro}`,
        zoneOrLocation: bZona.trim(),
        packageSelected: bPaquete,
        summaryText: summary,
        payload: {
          giro: bGiro,
          zona: bZona.trim(),
          presupuesto: bPresupuesto,
          licenciaAlcohol: bLicencia,
          paquete: bPaquete,
          notas: bNotas.trim(),
        },
      });
      setCompleted((prev) => ({
        ...prev,
        buscador: { summary, waUrl, savedToDb: res.savedToDb },
      }));
      triggerWhatsAppLink(waUrl);
      showToast('Tu búsqueda está lista y enviada a WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitTraspaso = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!tNombre.trim()) errs.tNombre = 'Escribe tu nombre.';
    if (!digitsOk(tTel)) errs.tTel = 'Escribe un WhatsApp válido de 10 dígitos.';
    if (!tNegocio.trim()) errs.tNegocio = 'Escribe el nombre del negocio.';
    if (!tGiro) errs.tGiro = 'Elige el giro del negocio.';
    if (!tUbicacion.trim()) errs.tUbicacion = 'Indica dónde está el negocio.';
    if (!tPrecio.trim()) errs.tPrecio = 'Escribe el valor del traspaso.';

    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      showToast('Faltan datos por llenar. Revisa los campos marcados.');
      return;
    }

    const summary =
      'FORMULARIO DE TRASPASO — TRADIA\n' +
      formatLine('Nombre', tNombre) +
      formatLine('WhatsApp', tTel) +
      formatLine('Negocio', tNegocio) +
      formatLine('Giro', tGiro) +
      formatLine('Ubicación', tUbicacion) +
      formatLine('Superficie', tM2.trim() ? `${tM2.trim()} m²` : '') +
      formatLine('Valor del traspaso', formatMoney(tPrecio)) +
      formatLine('Renta mensual', formatMoney(tRenta)) +
      formatLine('Años operando', tAnios) +
      formatLine('Incluye', tIncluye.join(', ')) +
      formatLine('Paquete', tPaquete) +
      formatLine('Descripción', tDesc);

    const waUrl = `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(summary)}`;

    setSubmitting(true);
    try {
      const res = await onSubmitForm({
        formType: 'traspaso',
        contactName: tNombre.trim(),
        whatsapp: tTel.trim(),
        titleOrBusiness: tNegocio.trim(),
        zoneOrLocation: tUbicacion.trim(),
        packageSelected: tPaquete,
        summaryText: summary,
        payload: {
          negocio: tNegocio.trim(),
          giro: tGiro,
          ubicacion: tUbicacion.trim(),
          superficieM2: tM2.trim(),
          valorTraspaso: tPrecio.trim(),
          rentaMensual: tRenta.trim(),
          aniosOperando: tAnios.trim(),
          incluye: tIncluye,
          paquete: tPaquete,
          descripcion: tDesc.trim(),
        },
      });
      setCompleted((prev) => ({
        ...prev,
        traspaso: { summary, waUrl, savedToDb: res.savedToDb },
      }));
      triggerWhatsAppLink(waUrl);
      showToast('Los datos de tu traspaso están listos y enviados a WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderPackagesGrid = () => (
    <div className="space-y-3 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {activePackages.map((pkg, idx) => (
          <div
            key={pkg.id}
            className={`rounded-xl border p-4 transition-all ${
              idx === 2
                ? 'border-[#F6710C] bg-orange-50/40 shadow-xs'
                : 'border-gray-200 bg-gray-50/70'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold text-[#0F1014] uppercase tracking-wide">
                {pkg.name}
              </h3>
              {idx === 2 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F6710C] text-white">
                  Completo
                </span>
              )}
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-[#0F1014]">
              ${pkg.priceMxn.toLocaleString('es-MX')}{' '}
              <span className="text-xs font-bold text-gray-500">MXN</span>
            </div>
            <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">{pkg.description}</p>
          </div>
        ))}
      </div>
      {cfg.extraListingPriceMxn > 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-4 py-2.5 text-xs flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#F6710C] shrink-0" />
          <span>
            <strong>Publicación adicional: ${cfg.extraListingPriceMxn} MXN</strong> — por cada anuncio extra que quieras publicar.
          </span>
        </div>
      )}
    </div>
  );

  const renderCompletedBox = (type: FormSubmissionType, title: string, resetFn: () => void) => {
    const info = completed[type];
    if (!info) return null;
    return (
      <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <h3 className="text-sm font-extrabold text-emerald-950">{title}</h3>
              <p className="text-xs text-emerald-800">
                Si WhatsApp no se abrió automáticamente, presiona el botón verde o copia el resumen y mándalo al{' '}
                <strong>{waDisplay}</strong>.
              </p>
            </div>
          </div>
          {info.savedToDb && (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 border border-emerald-300 self-start sm:self-auto">
              Registrado en sistema
            </span>
          )}
        </div>

        <pre className="bg-white border border-emerald-200 rounded-xl p-4 text-xs text-gray-800 whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto">
          {info.summary}
        </pre>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={info.waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1faa55] hover:bg-[#18944a] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Abrir en WhatsApp ({waDisplay})
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={() => handleCopySummary(info.summary)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 text-xs font-bold rounded-xl transition-colors"
          >
            <Copy className="w-4 h-4 text-[#F6710C]" />
            Copiar resumen
          </button>
          <button
            type="button"
            onClick={resetFn}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-gray-600 hover:text-[#0F1014]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Nueva solicitud
          </button>
        </div>
      </div>
    );
  };

  if (cfg.enabled === false || availableTabs.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-3">
        <h1 className="text-2xl font-extrabold text-[#0F1014]">Formularios no disponibles</h1>
        <p className="text-sm text-gray-500">
          El módulo de formularios se encuentra temporalmente desactivado desde el panel de administración.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#f4f6f7] min-h-[80vh] py-8 sm:py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Hero Header */}
        <div
          className="rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
          style={{ backgroundColor: settings.primaryColor || '#0F1014' }}
        >
          <div className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#F6710C] mb-2">
            {settings.brandName || 'TRADIA'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            {cfg.headerTitle || 'Formularios Tradia'}
          </h1>
          <p className="text-sm text-gray-300 mt-2 max-w-xl leading-relaxed">
            {cfg.headerSubtitle}
          </p>
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="text-xs font-bold px-3 py-1 rounded-full border border-white/25 bg-white/10">
              Respuesta directa por WhatsApp ({waDisplay})
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full border border-[#F6710C]/50 bg-[#F6710C]/15 text-orange-200">
              Paquetes desde ${activePackages[0]?.priceMxn ?? 99} MXN
            </span>
          </div>
        </div>

        {/* Toast */}
        {toastMsg && (
          <div className="bg-[#0F1014] text-white px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-[#F6710C] shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* 3 Form Tabs */}
        <div
          className={`grid gap-2.5 ${
            availableTabs.length === 3
              ? 'grid-cols-1 sm:grid-cols-3'
              : availableTabs.length === 2
              ? 'grid-cols-1 sm:grid-cols-2'
              : 'grid-cols-1'
          }`}
          role="tablist"
        >
          {availableTabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveTab(tab.id);
                  setErrors({});
                }}
                className={`rounded-2xl p-4 border-2 text-left sm:text-center flex sm:flex-col items-center gap-3 sm:gap-1.5 transition-all ${
                  selected
                    ? 'bg-[#0F1014] border-[#0F1014] text-white shadow-md'
                    : 'bg-white border-gray-200 text-[#0F1014] hover:border-[#F6710C]/50'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    selected ? 'bg-[#F6710C] text-white' : 'bg-orange-50 text-[#F6710C]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-extrabold">{tab.label}</div>
                  <div className={`text-[11px] mt-0.5 ${selected ? 'text-gray-300' : 'text-gray-500'}`}>
                    {tab.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* ============================================================ */}
        {/* PANEL 1: CLASIFICADOS */}
        {/* ============================================================ */}
        {activeTab === 'clasificado' && (
          <section className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-orange-50 text-[#F6710C] border border-orange-200">
                Paquetes: {activePackages.map((p) => `$${p.priceMxn}`).join(' · ')} MXN
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1014]">Publicar un clasificado</h2>
            <p className="text-sm text-gray-600 mt-1 mb-5">
              Anuncia mobiliario, equipo o insumos en los clasificados de Tradia. Elige tu paquete:
            </p>

            {renderPackagesGrid()}

            <form onSubmit={handleSubmitClasificado} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Tipo de clasificado <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={cTipo}
                    onChange={(e) => {
                      setCTipo(e.target.value);
                      clearError('cTipo');
                    }}
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 bg-white focus:outline-none focus:border-[#F6710C] ${
                      errors.cTipo ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Selecciona…</option>
                    {CLASIFICADO_TYPES.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.cTipo && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.cTipo}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Precio (MXN)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cPrecio}
                    onChange={(e) => setCPrecio(e.target.value)}
                    placeholder="Ej. 18,500"
                    className="w-full text-sm border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C]"
                  />
                  <p className="text-[11px] text-gray-500 mt-1">Déjalo vacío si es “a tratar”.</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Título del anuncio <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={cTitulo}
                  onChange={(e) => {
                    setCTitulo(e.target.value);
                    clearError('cTitulo');
                  }}
                  placeholder="Ej. Horno industrial de convección Rational en excelente estado"
                  className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                    errors.cTitulo ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                  }`}
                />
                {errors.cTitulo && (
                  <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.cTitulo}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Descripción <span className="text-red-600">*</span>
                </label>
                <textarea
                  rows={3}
                  value={cDesc}
                  onChange={(e) => {
                    setCDesc(e.target.value);
                    clearError('cDesc');
                  }}
                  placeholder="Estado del equipo, medidas, marca, tiempo de uso, condiciones de entrega…"
                  className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                    errors.cDesc ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                  }`}
                />
                {errors.cDesc && (
                  <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.cDesc}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Zona / Ciudad <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={cZona}
                    onChange={(e) => {
                      setCZona(e.target.value);
                      clearError('cZona');
                    }}
                    placeholder="Ej. Juriquilla, Querétaro"
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                      errors.cZona ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  />
                  {errors.cZona && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.cZona}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">¿Tienes fotos?</label>
                  <select
                    value={cFotos}
                    onChange={(e) => setCFotos(e.target.value)}
                    className="w-full text-sm border border-gray-300 rounded-xl px-3.5 py-2.5 bg-white focus:outline-none focus:border-[#F6710C]"
                  >
                    <option value="Sí, las envío por WhatsApp">Sí, las envío por WhatsApp</option>
                    <option value="No tengo fotos">No tengo fotos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Tu nombre <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    autoComplete="name"
                    value={cNombre}
                    onChange={(e) => {
                      setCNombre(e.target.value);
                      clearError('cNombre');
                    }}
                    placeholder="Nombre y apellido"
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                      errors.cNombre ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  />
                  {errors.cNombre && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.cNombre}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Tu WhatsApp <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={cTel}
                    onChange={(e) => {
                      setCTel(e.target.value);
                      clearError('cTel');
                    }}
                    placeholder="10 dígitos"
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                      errors.cTel ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  />
                  {errors.cTel && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.cTel}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Paquete que te interesa</label>
                <select
                  value={cPaquete}
                  onChange={(e) => setCPaquete(e.target.value)}
                  className="w-full text-sm border border-gray-300 rounded-xl px-3.5 py-2.5 bg-white focus:outline-none focus:border-[#F6710C]"
                >
                  {packageSelectOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-5 bg-[#1faa55] hover:bg-[#18944a] disabled:opacity-60 text-white text-sm font-extrabold rounded-xl shadow-md flex items-center justify-center gap-2 transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                {submitting ? 'Enviando solicitud...' : 'Enviar por WhatsApp'}
              </button>
              <p className="text-[11px] text-gray-500 text-center">
                Al enviar se registra tu solicitud y se abre WhatsApp con tu clasificado ya escrito, listo para mandarlo a Tradia.
              </p>
            </form>

            {renderCompletedBox('clasificado', 'Tu clasificado está listo', () => {
              setCTipo('');
              setCPrecio('');
              setCTitulo('');
              setCDesc('');
              setCZona('');
              setCNombre('');
              setCTel('');
              setCompleted((prev) => ({ ...prev, clasificado: undefined }));
            })}
          </section>
        )}

        {/* ============================================================ */}
        {/* PANEL 2: BUSCADOR DE NEGOCIOS */}
        {/* ============================================================ */}
        {activeTab === 'buscador' && (
          <section className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
            <div className="mb-2">
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-orange-50 text-[#F6710C] border border-orange-200">
                Costo del servicio: ${cfg.buscadorServicePriceMxn.toLocaleString('es-MX')} MXN
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1014]">Buscador de Negocios</h2>
            <p className="text-sm text-gray-600 mt-1 mb-5">
              Cuéntanos qué negocio buscas y te mandamos opciones de traspasos que coincidan con tu inversión. También puedes elegir un paquete de publicación:
            </p>

            {renderPackagesGrid()}

            <form onSubmit={handleSubmitBuscador} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Tu nombre <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    autoComplete="name"
                    value={bNombre}
                    onChange={(e) => {
                      setBNombre(e.target.value);
                      clearError('bNombre');
                    }}
                    placeholder="Nombre y apellido"
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                      errors.bNombre ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  />
                  {errors.bNombre && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.bNombre}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Tu WhatsApp <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={bTel}
                    onChange={(e) => {
                      setBTel(e.target.value);
                      clearError('bTel');
                    }}
                    placeholder="10 dígitos"
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                      errors.bTel ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  />
                  {errors.bTel && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.bTel}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Tipo de negocio que buscas <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={bGiro}
                    onChange={(e) => {
                      setBGiro(e.target.value);
                      clearError('bGiro');
                    }}
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 bg-white focus:outline-none focus:border-[#F6710C] ${
                      errors.bGiro ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Selecciona…</option>
                    {BUSINESS_GIROS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.bGiro && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.bGiro}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Zona de interés <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={bZona}
                    onChange={(e) => {
                      setBZona(e.target.value);
                      clearError('bZona');
                    }}
                    placeholder="Ej. Centro Sur, Querétaro"
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                      errors.bZona ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  />
                  {errors.bZona && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.bZona}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Presupuesto de inversión <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={bPresupuesto}
                    onChange={(e) => {
                      setBPresupuesto(e.target.value);
                      clearError('bPresupuesto');
                    }}
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 bg-white focus:outline-none focus:border-[#F6710C] ${
                      errors.bPresupuesto ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Selecciona…</option>
                    {BUDGET_RANGES.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.bPresupuesto && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.bPresupuesto}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    ¿Necesitas licencia de alcohol?
                  </label>
                  <select
                    value={bLicencia}
                    onChange={(e) => setBLicencia(e.target.value)}
                    className="w-full text-sm border border-gray-300 rounded-xl px-3.5 py-2.5 bg-white focus:outline-none focus:border-[#F6710C]"
                  >
                    <option value="Indiferente">Indiferente</option>
                    <option value="Sí, indispensable">Sí, indispensable</option>
                    <option value="No la necesito">No la necesito</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">Paquete que te interesa</label>
                <select
                  value={bPaquete}
                  onChange={(e) => setBPaquete(e.target.value)}
                  className="w-full text-sm border border-gray-300 rounded-xl px-3.5 py-2.5 bg-white focus:outline-none focus:border-[#F6710C]"
                >
                  {buscadorPackageOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Algo más que debamos saber
                </label>
                <textarea
                  rows={3}
                  value={bNotas}
                  onChange={(e) => setBNotas(e.target.value)}
                  placeholder="Ej. Que ya esté operando, con terraza, con equipo incluido…"
                  className="w-full text-sm border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-5 bg-[#1faa55] hover:bg-[#18944a] disabled:opacity-60 text-white text-sm font-extrabold rounded-xl shadow-md flex items-center justify-center gap-2 transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                {submitting ? 'Enviando solicitud...' : 'Enviar mi búsqueda por WhatsApp'}
              </button>
              <p className="text-[11px] text-gray-500 text-center">
                Al enviar se registra tu búsqueda y se abre WhatsApp con los datos ya escritos, listos para mandarlos a Tradia.
              </p>
            </form>

            {renderCompletedBox('buscador', 'Tu búsqueda está lista', () => {
              setBNombre('');
              setBTel('');
              setBGiro('');
              setBZona('');
              setBPresupuesto('');
              setBLicencia('Indiferente');
              setBNotas('');
              setCompleted((prev) => ({ ...prev, buscador: undefined }));
            })}
          </section>
        )}

        {/* ============================================================ */}
        {/* PANEL 3: PUBLICA TU TRASPASO */}
        {/* ============================================================ */}
        {activeTab === 'traspaso' && (
          <section className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1014]">Publica tu traspaso</h2>
            <p className="text-sm text-gray-600 mt-1 mb-5">
              Formulario para anunciar tu negocio en la plataforma de Tradia. Elige tu paquete:
            </p>

            {renderPackagesGrid()}

            <form onSubmit={handleSubmitTraspaso} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Tu nombre <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    autoComplete="name"
                    value={tNombre}
                    onChange={(e) => {
                      setTNombre(e.target.value);
                      clearError('tNombre');
                    }}
                    placeholder="Nombre y apellido"
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                      errors.tNombre ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  />
                  {errors.tNombre && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.tNombre}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Tu WhatsApp <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={tTel}
                    onChange={(e) => {
                      setTTel(e.target.value);
                      clearError('tTel');
                    }}
                    placeholder="10 dígitos"
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                      errors.tTel ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  />
                  {errors.tTel && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.tTel}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Nombre del negocio <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={tNegocio}
                    onChange={(e) => {
                      setTNegocio(e.target.value);
                      clearError('tNegocio');
                    }}
                    placeholder="Ej. Cafetería La Esquina"
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                      errors.tNegocio ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  />
                  {errors.tNegocio && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.tNegocio}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Giro <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={tGiro}
                    onChange={(e) => {
                      setTGiro(e.target.value);
                      clearError('tGiro');
                    }}
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 bg-white focus:outline-none focus:border-[#F6710C] ${
                      errors.tGiro ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Selecciona…</option>
                    {BUSINESS_GIROS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.tGiro && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.tGiro}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Ubicación <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={tUbicacion}
                    onChange={(e) => {
                      setTUbicacion(e.target.value);
                      clearError('tUbicacion');
                    }}
                    placeholder="Colonia / zona y ciudad"
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                      errors.tUbicacion ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  />
                  {errors.tUbicacion && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.tUbicacion}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Superficie (m²)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={tM2}
                    onChange={(e) => setTM2(e.target.value)}
                    placeholder="Ej. 200"
                    className="w-full text-sm border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">
                    Valor del traspaso (MXN) <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={tPrecio}
                    onChange={(e) => {
                      setTPrecio(e.target.value);
                      clearError('tPrecio');
                    }}
                    placeholder="Ej. 980,000"
                    className={`w-full text-sm border rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C] ${
                      errors.tPrecio ? 'border-red-500 bg-red-50/40' : 'border-gray-300'
                    }`}
                  />
                  {errors.tPrecio && (
                    <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.tPrecio}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Renta mensual (MXN)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={tRenta}
                    onChange={(e) => setTRenta(e.target.value)}
                    placeholder="Ej. 25,000"
                    className="w-full text-sm border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Años operando</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={tAnios}
                    onChange={(e) => setTAnios(e.target.value)}
                    placeholder="Ej. 3"
                    className="w-full text-sm border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1.5">Paquete que te interesa</label>
                  <select
                    value={tPaquete}
                    onChange={(e) => setTPaquete(e.target.value)}
                    className="w-full text-sm border border-gray-300 rounded-xl px-3.5 py-2.5 bg-white focus:outline-none focus:border-[#F6710C]"
                  >
                    {packageSelectOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Chips: ¿Qué incluye el traspaso? */}
              <fieldset className="pt-2">
                <legend className="text-xs font-bold text-gray-700 mb-2">
                  ¿Qué incluye el traspaso?
                </legend>
                <div className="flex flex-wrap gap-2">
                  {TRASPASO_INCLUDES_CHIPS.map((chip) => {
                    const active = tIncluye.includes(chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleChip(chip)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                          active
                            ? 'bg-[#0F1014] border-[#0F1014] text-white shadow-xs'
                            : 'bg-gray-50 border-gray-300 text-gray-700 hover:border-[#F6710C]'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 text-[#F6710C]" />}
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Descripción del negocio
                </label>
                <textarea
                  rows={3}
                  value={tDesc}
                  onChange={(e) => setTDesc(e.target.value)}
                  placeholder="Ventas promedio, horario, personal, por qué se traspasa…"
                  className="w-full text-sm border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#F6710C]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-5 bg-[#1faa55] hover:bg-[#18944a] disabled:opacity-60 text-white text-sm font-extrabold rounded-xl shadow-md flex items-center justify-center gap-2 transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                {submitting ? 'Enviando solicitud...' : 'Enviar mi traspaso por WhatsApp'}
              </button>
              <p className="text-[11px] text-gray-500 text-center">
                Al enviar se registra tu traspaso y se abre WhatsApp con los datos de tu negocio ya escritos, listos para mandarlos a Tradia.
              </p>
            </form>

            {renderCompletedBox('traspaso', 'Los datos de tu traspaso están listos', () => {
              setTNombre('');
              setTTel('');
              setTNegocio('');
              setTGiro('');
              setTUbicacion('');
              setTM2('');
              setTPrecio('');
              setTRenta('');
              setTAnios('');
              setTIncluye([]);
              setTDesc('');
              setCompleted((prev) => ({ ...prev, traspaso: undefined }));
            })}
          </section>
        )}

        {/* Alliance Footer Note */}
        <div className="text-center text-xs text-gray-500 py-2 space-y-1">
          <p className="font-semibold text-gray-700">{cfg.allianceNote}</p>
          <p>
            Dudas:{' '}
            <a
              href={`https://wa.me/${cleanWaDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#F6710C] hover:underline"
            >
              WhatsApp {waDisplay}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};
