import React, { useState } from 'react';
import {
  X,
  Save,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  Building2,
  DollarSign,
  MapPin,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import {
  CategoryItem,
  ListingStatus,
  TraspasoListing,
} from '../types/traspaso';
import { MEXICAN_STATES } from '../data/mockTraspasos';
import { sanitizeUrl, uploadMediaFile } from '../lib/supabase';

interface AdminListingEditorModalProps {
  initialListing?: TraspasoListing | null;
  categories: CategoryItem[];
  ownerId?: string | null;
  isAdmin: boolean;
  onClose: () => void;
  onSave: (listing: TraspasoListing) => Promise<void>;
}

export const AdminListingEditorModal: React.FC<AdminListingEditorModalProps> = ({
  initialListing,
  categories,
  ownerId,
  isAdmin,
  onClose,
  onSave,
}) => {
  const isEditing = Boolean(initialListing);

  const [id] = useState(
    initialListing?.id || `TRP-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [title, setTitle] = useState(initialListing?.title || '');
  const [category, setCategory] = useState(
    initialListing?.category || categories[0]?.id || 'restaurantes'
  );
  const [description, setDescription] = useState(initialListing?.description || '');
  const [reasonForTransfer, setReasonForTransfer] = useState(
    initialListing?.reasonForTransfer || ''
  );
  const [status, setStatus] = useState<ListingStatus>(
    initialListing?.status || (isAdmin ? 'activo' : 'en_revision')
  );
  const [operationStatus, setOperationStatus] = useState<'activa' | 'cerrado_equipado'>(
    initialListing?.operationStatus || 'activa'
  );

  // Financials
  const [price, setPrice] = useState<number>(initialListing?.price || 1200000);
  const [monthlyRent, setMonthlyRent] = useState<number>(initialListing?.monthlyRent || 35000);
  const [monthlySales, setMonthlySales] = useState<number>(initialListing?.monthlySales || 300000);
  const [estimatedProfit, setEstimatedProfit] = useState<number>(
    initialListing?.estimatedProfit || 75000
  );
  const [areaSqMeters, setAreaSqMeters] = useState<number>(initialListing?.areaSqMeters || 120);
  const [employeesCount, setEmployeesCount] = useState<number>(
    initialListing?.employeesCount || 4
  );
  const [businessAgeYears, setBusinessAgeYears] = useState<number>(
    initialListing?.businessAgeYears || 3
  );

  // Location
  const [state, setState] = useState(initialListing?.location.state || 'Ciudad de México');
  const [cityOrMunicipality, setCityOrMunicipality] = useState(
    initialListing?.location.cityOrMunicipality || ''
  );
  const [neighborhood, setNeighborhood] = useState(
    initialListing?.location.neighborhood || ''
  );
  const [lat, setLat] = useState<number>(initialListing?.location.lat || 19.4326);
  const [lng, setLng] = useState<number>(initialListing?.location.lng || -99.1332);
  const [isConfidentialLocation, setIsConfidentialLocation] = useState(
    Boolean(initialListing?.location.isConfidentialLocation)
  );

  // Lease & Licenses
  const [yearsRemaining, setYearsRemaining] = useState<number>(
    initialListing?.leaseTerms.yearsRemaining ?? 3
  );
  const [isRenewable, setIsRenewable] = useState<boolean>(
    initialListing?.leaseTerms.isRenewable ?? true
  );
  const [guarantorRequired, setGuarantorRequired] = useState(
    initialListing?.leaseTerms.guarantorRequired || 'Aval con bien raíz o póliza jurídica'
  );
  const [securityDepositMonths, setSecurityDepositMonths] = useState<number>(
    initialListing?.leaseTerms.securityDepositMonths ?? 2
  );

  const [hasLiquorLicense, setHasLiquorLicense] = useState(
    Boolean(initialListing?.licenses.hasLiquorLicense)
  );
  const [hasTradeMark, setHasTradeMark] = useState(
    Boolean(initialListing?.licenses.hasTradeMark)
  );
  const [includesLegalEntity, setIncludesLegalEntity] = useState(
    Boolean(initialListing?.licenses.includesLegalEntity)
  );
  const [sanitaryPermits, setSanitaryPermits] = useState(
    initialListing?.licenses.sanitaryPermits ?? true
  );

  // Badges & Contact
  const [verified, setVerified] = useState(Boolean(initialListing?.verified));
  const [featured, setFeatured] = useState(Boolean(initialListing?.featured));
  const [opportunityBadge, setOpportunityBadge] = useState(
    Boolean(initialListing?.opportunityBadge)
  );
  const [sellerName, setSellerName] = useState(initialListing?.sellerName || '');
  const [contactPhone, setContactPhone] = useState(initialListing?.contactPhone || '');
  const [sellerType, setSellerType] = useState<'propietario' | 'broker'>(
    initialListing?.sellerType || 'propietario'
  );

  // Assets & Images
  const [assets, setAssets] = useState<string[]>(initialListing?.includedAssets || []);
  const [newAsset, setNewAsset] = useState('');
  const [images, setImages] = useState<string[]>(
    initialListing?.images || ['/src/assets/images/biz_cafeteria_artesanal_1794418592963.jpg']
  );
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    const res = await uploadMediaFile(file, 'listings');
    setUploading(false);
    if (res.error) {
      setErrorMsg(res.error);
    } else if (res.url) {
      setImages((prev) => [...prev, res.url!]);
    }
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const clean = sanitizeUrl(newImageUrl);
    if (!clean) {
      setErrorMsg('Ingresa una URL de imagen válida (https://... o ruta local /...).');
      return;
    }
    setImages((prev) => [...prev, clean]);
    setNewImageUrl('');
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim() || !cityOrMunicipality.trim() || !description.trim()) {
      setErrorMsg('Completa título, municipio/alcaldía y descripción.');
      return;
    }

    const catObj = categories.find((c) => c.id === category);
    const profitMargin =
      monthlySales > 0 ? Number(((estimatedProfit / monthlySales) * 100).toFixed(1)) : 0;
    const roiMonths = estimatedProfit > 0 ? Math.ceil(price / estimatedProfit) : 18;

    const slug =
      initialListing?.slug ||
      title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const payload: TraspasoListing = {
      id,
      ownerId: initialListing?.ownerId ?? ownerId ?? null,
      title: title.trim(),
      slug,
      description: description.trim(),
      category,
      categoryLabel: catObj?.label || category,
      price: Number(price) || 0,
      monthlyRent: Number(monthlyRent) || 0,
      monthlySales: Number(monthlySales) || 0,
      estimatedProfit: Number(estimatedProfit) || 0,
      profitMargin,
      areaSqMeters: Number(areaSqMeters) || 0,
      employeesCount: Number(employeesCount) || 0,
      businessAgeYears: Number(businessAgeYears) || 0,
      roiMonths,
      location: {
        state,
        cityOrMunicipality: cityOrMunicipality.trim(),
        neighborhood: neighborhood.trim(),
        lat: Number(lat) || 19.4326,
        lng: Number(lng) || -99.1332,
        isConfidentialLocation,
      },
      operationStatus,
      status,
      includedAssets: assets,
      leaseTerms: {
        yearsRemaining: Number(yearsRemaining) || 1,
        isRenewable,
        guarantorRequired: guarantorRequired.trim(),
        securityDepositMonths: Number(securityDepositMonths) || 1,
      },
      licenses: {
        hasLiquorLicense,
        hasTradeMark,
        includesLegalEntity,
        sanitaryPermits,
      },
      reasonForTransfer: reasonForTransfer.trim(),
      images:
        images.length > 0
          ? images
          : ['/src/assets/images/biz_cafeteria_artesanal_1794418592963.jpg'],
      verified: isAdmin ? verified : Boolean(initialListing?.verified),
      featured: isAdmin ? featured : Boolean(initialListing?.featured),
      opportunityBadge: isAdmin ? opportunityBadge : Boolean(initialListing?.opportunityBadge),
      publishedAt: initialListing?.publishedAt || new Date().toISOString().split('T')[0],
      viewsCount: initialListing?.viewsCount || 0,
      leadsCount: initialListing?.leadsCount || 0,
      contactPhone: contactPhone.trim(),
      sellerName: sellerName.trim(),
      sellerType,
    };

    setSaving(true);
    try {
      await onSave(payload);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al guardar el negocio en Supabase.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs overflow-y-auto flex justify-center p-3 sm:p-6">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-auto border border-gray-100 flex flex-col max-h-[92vh]">
        <div className="bg-[#0F1014] text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#F6710C]" />
            <div>
              <h2 className="text-base font-bold">
                {isEditing ? `Editar Traspaso (${id})` : `Nuevo Traspaso (${id})`}
              </h2>
              <p className="text-[11px] text-gray-400">
                Editor integral del catálogo conectado a Supabase
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6 flex-1">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl p-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Status & Admin Flags */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1">
                Estado de Publicación
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ListingStatus)}
                className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
              >
                <option value="activo">Activo (Visible en catálogo)</option>
                <option value="en_revision">En revisión</option>
                <option value="pausado">Pausado</option>
                <option value="vendido">Vendido / Traspasado</option>
              </select>
            </div>

            {isAdmin && (
              <div className="flex flex-wrap items-center gap-4 pt-4 md:pt-5 text-xs">
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={verified}
                    onChange={(e) => setVerified(e.target.checked)}
                    className="accent-[#F6710C]"
                  />
                  Verificado
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="accent-[#F6710C]"
                  />
                  Destacado en Inicio
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={opportunityBadge}
                    onChange={(e) => setOpportunityBadge(e.target.checked)}
                    className="accent-[#F6710C]"
                  />
                  Oportunidad Urgente
                </label>
              </div>
            )}
          </div>

          {/* General Info */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500">
              1. Información General
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">Título *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Giro *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Descripción detallada *
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Motivo del traspaso
                </label>
                <input
                  type="text"
                  value={reasonForTransfer}
                  onChange={(e) => setReasonForTransfer(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Estatus Operativo
                </label>
                <select
                  value={operationStatus}
                  onChange={(e) => setOperationStatus(e.target.value as any)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 bg-white"
                >
                  <option value="activa">En operación activa</option>
                  <option value="cerrado_equipado">Cerrado / equipado listo para operar</option>
                </select>
              </div>
            </div>
          </div>

          {/* Financials */}
          <div className="space-y-3 pt-4 border-t border-gray-100">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-[#F6710C]" /> 2. Métricas Financieras y Local
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Precio Traspaso (MXN)</label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Renta Mensual</label>
                <input
                  type="number"
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Ventas / Mes</label>
                <input
                  type="number"
                  value={monthlySales}
                  onChange={(e) => setMonthlySales(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Utilidad Neta / Mes</label>
                <input
                  type="number"
                  value={estimatedProfit}
                  onChange={(e) => setEstimatedProfit(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Superficie (m²)</label>
                <input
                  type="number"
                  value={areaSqMeters}
                  onChange={(e) => setAreaSqMeters(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Empleados</label>
                <input
                  type="number"
                  value={employeesCount}
                  onChange={(e) => setEmployeesCount(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Antigüedad (años)</label>
                <input
                  type="number"
                  value={businessAgeYears}
                  onChange={(e) => setBusinessAgeYears(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="space-y-3 pt-4 border-t border-gray-100">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#F6710C]" /> 3. Ubicación y Mapa
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Estado</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
                >
                  {MEXICAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Municipio / Alcaldía *</label>
                <input
                  type="text"
                  required
                  value={cityOrMunicipality}
                  onChange={(e) => setCityOrMunicipality(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Colonia / Zona</label>
                <input
                  type="text"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 items-center">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Latitud</label>
                <input
                  type="number"
                  step="0.0001"
                  value={lat}
                  onChange={(e) => setLat(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Longitud</label>
                <input
                  type="number"
                  step="0.0001"
                  value={lng}
                  onChange={(e) => setLng(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-amber-800 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isConfidentialLocation}
                  onChange={(e) => setIsConfidentialLocation(e.target.checked)}
                  className="accent-[#F6710C]"
                />
                Ubicación Confidencial (NDA)
              </label>
            </div>
          </div>

          {/* Lease & Licenses */}
          <div className="space-y-3 pt-4 border-t border-gray-100">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F6710C]" /> 4. Arrendamiento, Licencias y Contacto
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Años contrato</label>
                <input
                  type="number"
                  value={yearsRemaining}
                  onChange={(e) => setYearsRemaining(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Meses depósito</label>
                <input
                  type="number"
                  value={securityDepositMonths}
                  onChange={(e) => setSecurityDepositMonths(Number(e.target.value))}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-700 mb-1">Garantía / Aval</label>
                <input
                  type="text"
                  value={guarantorRequired}
                  onChange={(e) => setGuarantorRequired(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs bg-gray-50 p-3 rounded-xl border border-gray-200">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={isRenewable} onChange={(e) => setIsRenewable(e.target.checked)} className="accent-[#F6710C]" />
                Contrato renovable
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={hasLiquorLicense} onChange={(e) => setHasLiquorLicense(e.target.checked)} className="accent-[#F6710C]" />
                Permiso alcoholes
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={hasTradeMark} onChange={(e) => setHasTradeMark(e.target.checked)} className="accent-[#F6710C]" />
                Marca IMPI
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={includesLegalEntity} onChange={(e) => setIncludesLegalEntity(e.target.checked)} className="accent-[#F6710C]" />
                Sociedad / RFC
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={sanitaryPermits} onChange={(e) => setSanitaryPermits(e.target.checked)} className="accent-[#F6710C]" />
                Permisos sanitarios
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre Vendedor</label>
                <input
                  type="text"
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">WhatsApp (10 dígitos)</label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tipo Publicador</label>
                <select
                  value={sellerType}
                  onChange={(e) => setSellerType(e.target.value as any)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
                >
                  <option value="propietario">Propietario directo</option>
                  <option value="broker">Broker comercial</option>
                </select>
              </div>
            </div>
          </div>

          {/* Included Assets */}
          <div className="space-y-2 pt-4 border-t border-gray-100">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500">
              5. Activos e Inventario Incluido
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ej. Cámara de refrigeración, horno Rational..."
                value={newAsset}
                onChange={(e) => setNewAsset(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newAsset.trim()) {
                      setAssets([...assets, newAsset.trim()]);
                      setNewAsset('');
                    }
                  }
                }}
                className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
              />
              <button
                type="button"
                onClick={() => {
                  if (newAsset.trim()) {
                    setAssets([...assets, newAsset.trim()]);
                    setNewAsset('');
                  }
                }}
                className="px-3 py-2 bg-[#0F1014] text-white text-xs font-bold rounded-lg hover:bg-[#F6710C]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              {assets.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-gray-50 px-3 py-1.5 rounded-lg text-xs border border-gray-100"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => setAssets(assets.filter((_, i) => i !== idx))}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Images Manager */}
          <div className="space-y-3 pt-4 border-t border-gray-100">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-[#F6710C]" /> 6. Galería de Imágenes
            </h3>
            <div className="flex flex-col sm:flex-row gap-2">
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg cursor-pointer transition-colors shrink-0">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'Subiendo...' : 'Subir Foto a Supabase'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleUploadFile}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
              <input
                type="text"
                placeholder="O pega URL directa (https://...)"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-lg shrink-0"
              >
                Añadir URL
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((img, i) => (
                <div key={i} className="relative aspect-[4/3] rounded-lg overflow-hidden border border-gray-200 group">
                  <img src={img} alt={`Foto ${i + 1}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                    className="absolute top-1.5 right-1.5 p-1 bg-black/70 text-white rounded-md hover:bg-red-600"
                    title="Quitar imagen"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  {i === 0 && (
                    <span className="absolute bottom-1.5 left-1.5 bg-[#F6710C] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      Portada
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#F6710C] hover:bg-[#e06206] disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-md"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
