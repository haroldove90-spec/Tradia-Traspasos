import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Upload,
  Building2,
  ShieldCheck,
  Plus,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import {
  BusinessCategory,
  CategoryItem,
  PublishPlan,
  TraspasoListing,
  UserProfile,
} from '../types/traspaso';
import { MEXICAN_STATES } from '../data/mockTraspasos';
import { sanitizeUrl, uploadMediaFile } from '../lib/supabase';

interface PublishWizardModalProps {
  categories: CategoryItem[];
  plans: PublishPlan[];
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
  onClose: () => void;
  onPublishSuccess: (newListing: TraspasoListing) => Promise<void>;
}

export const PublishWizardModal: React.FC<PublishWizardModalProps> = ({
  categories,
  plans,
  currentUser,
  onOpenAuth,
  onClose,
  onPublishSuccess,
}) => {
  const activeCategories = categories.filter((c) => c.active);
  const activePlans = plans.filter((p) => p.active);

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [publishComplete, setPublishComplete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Step 1
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<BusinessCategory>(
    activeCategories[0]?.id || 'restaurantes'
  );
  const [description, setDescription] = useState('');
  const [state, setState] = useState('Ciudad de México');
  const [cityOrMunicipality, setCityOrMunicipality] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [isConfidentialLocation, setIsConfidentialLocation] = useState(false);
  const [reasonForTransfer, setReasonForTransfer] = useState('');

  // Step 2
  const [price, setPrice] = useState<number | ''>('');
  const [monthlyRent, setMonthlyRent] = useState<number | ''>('');
  const [monthlySales, setMonthlySales] = useState<number | ''>('');
  const [estimatedProfit, setEstimatedProfit] = useState<number | ''>('');
  const [areaSqMeters, setAreaSqMeters] = useState<number | ''>('');
  const [employeesCount, setEmployeesCount] = useState<number | ''>('');
  const [businessAgeYears, setBusinessAgeYears] = useState<number | ''>('');
  const [hasLiquorLicense, setHasLiquorLicense] = useState(false);
  const [hasTradeMark, setHasTradeMark] = useState(false);
  const [includesLegalEntity, setIncludesLegalEntity] = useState(false);
  const [assetsList, setAssetsList] = useState<string[]>([
    'Mobiliario de comensales y estantería completa',
    'Equipo de refrigeración industrial',
    'Terminal de punto de venta e inventario',
  ]);
  const [newAssetInput, setNewAssetInput] = useState('');

  // Step 3: Photos
  const [selectedImages, setSelectedImages] = useState<string[]>([
    '/src/assets/images/biz_cafeteria_artesanal_1794418592963.jpg',
  ]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);

  // Step 4: Contact
  const [sellerName, setSellerName] = useState(currentUser?.fullName || '');
  const [contactPhone, setContactPhone] = useState(currentUser?.phone || '');
  const [sellerType, setSellerType] = useState<'propietario' | 'broker'>(
    currentUser?.role === 'broker' ? 'broker' : 'propietario'
  );
  const [requestVerification, setRequestVerification] = useState(true);

  // Step 5: Plan & Billing
  const [selectedPlan, setSelectedPlan] = useState<string>(activePlans[1]?.id || activePlans[0]?.id || 'destacado');
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'mercadopago' | 'oxxo'>('stripe');
  const [requiresCFDI, setRequiresCFDI] = useState(false);
  const [rfc, setRfc] = useState('');
  const [razonSocial, setRazonSocial] = useState('');

  const addAsset = () => {
    if (newAssetInput.trim()) {
      setAssetsList([...assetsList, newAssetInput.trim()]);
      setNewAssetInput('');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    const res = await uploadMediaFile(file, 'listings');
    setUploading(false);
    if (res.error) {
      setErrorMsg(res.error);
    } else if (res.url) {
      setSelectedImages((prev) => [...prev, res.url!]);
    }
    e.target.value = '';
  };

  const handleNextStep = () => {
    setErrorMsg(null);
    if (currentStep === 1) {
      if (!title.trim() || !description.trim() || !cityOrMunicipality.trim()) {
        setErrorMsg('Por favor completa el título, descripción y municipio.');
        return;
      }
    } else if (currentStep === 2) {
      if (!price || !monthlyRent) {
        setErrorMsg('Por favor indica al menos el precio del traspaso y la renta mensual.');
        return;
      }
    } else if (currentStep === 4) {
      if (!sellerName.trim() || !contactPhone.trim()) {
        setErrorMsg('Por favor proporciona tu nombre y número de WhatsApp.');
        return;
      }
    }
    setCurrentStep((prev) => Math.min(5, prev + 1));
  };

  const handleFinalPublish = async () => {
    setErrorMsg(null);
    if (!currentUser) {
      setErrorMsg('Inicia sesión o crea tu cuenta para guardar tu publicación en Supabase.');
      return;
    }

    setIsSubmitting(true);
    try {
      const generatedId = `TRP-${Math.floor(1000 + Math.random() * 9000)}`;
      const priceNum = Number(price) || 850000;
      const salesNum = Number(monthlySales) || 280000;
      const profitNum = Number(estimatedProfit) || 65000;
      const margin = salesNum > 0 ? Number(((profitNum / salesNum) * 100).toFixed(1)) : 22.0;
      const catLabel = activeCategories.find((c) => c.id === category)?.label || category;

      const isAdmin = currentUser.role === 'admin';
      const newListing: TraspasoListing = {
        id: generatedId,
        ownerId: currentUser.id,
        title: title.trim(),
        slug: title
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, ''),
        description: description.trim(),
        category,
        categoryLabel: catLabel,
        price: priceNum,
        monthlyRent: Number(monthlyRent) || 25000,
        monthlySales: salesNum,
        estimatedProfit: profitNum,
        profitMargin: margin,
        areaSqMeters: Number(areaSqMeters) || 120,
        employeesCount: Number(employeesCount) || 4,
        businessAgeYears: Number(businessAgeYears) || 3,
        roiMonths: profitNum > 0 ? Math.ceil(priceNum / profitNum) : 18,
        location: {
          state,
          cityOrMunicipality: cityOrMunicipality.trim(),
          neighborhood: neighborhood.trim() || 'Comercial',
          lat: 19.4326 + (Math.random() - 0.5) * 0.1,
          lng: -99.1332 + (Math.random() - 0.5) * 0.1,
          isConfidentialLocation,
        },
        operationStatus: 'activa',
        status: isAdmin ? 'activo' : 'en_revision',
        includedAssets: assetsList,
        leaseTerms: {
          yearsRemaining: 3,
          isRenewable: true,
          guarantorRequired: 'Aval con bien raíz o fianza mercantil',
          securityDepositMonths: 2,
        },
        licenses: {
          hasLiquorLicense,
          hasTradeMark,
          includesLegalEntity,
          sanitaryPermits: true,
        },
        reasonForTransfer: reasonForTransfer.trim() || 'Planes personales del titular',
        images:
          selectedImages.length > 0
            ? selectedImages
            : ['/src/assets/images/biz_cafeteria_artesanal_1794418592963.jpg'],
        verified: isAdmin ? requestVerification : false,
        featured: isAdmin ? selectedPlan !== 'basico' : false,
        opportunityBadge: isAdmin ? selectedPlan === 'premium' : false,
        publishedAt: new Date().toISOString().split('T')[0],
        viewsCount: 1,
        leadsCount: 0,
        contactPhone: contactPhone.trim(),
        sellerName: sellerName.trim(),
        sellerType,
      };

      await onPublishSuccess(newListing);
      setPublishComplete(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al guardar la publicación en la base de datos.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { num: 1, title: 'Datos Generales' },
    { num: 2, title: 'Finanzas e Inventario' },
    { num: 3, title: 'Fotografías' },
    { num: 4, title: 'Contacto & Verificación' },
    { num: 5, title: 'Plan de Publicación' },
  ];

  const currentPlanObj = activePlans.find((p) => p.id === selectedPlan);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs overflow-y-auto flex justify-center p-2 sm:p-4 md:p-6">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-auto border border-gray-100 flex flex-col max-h-[92vh]">
        <div className="bg-[#0F1014] text-white px-6 py-4 flex items-center justify-between border-b border-white/10 shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#F6710C]" />
              Publicar Traspaso de Negocio
            </h2>
            <p className="text-xs text-gray-400">
              Paso {currentStep} de 5: {steps[currentStep - 1].title}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-gray-50 border-b border-gray-200 px-6 py-3 shrink-0 hidden sm:block">
          <div className="flex items-center justify-between">
            {steps.map((st) => (
              <div key={st.num} className="flex items-center gap-2">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    currentStep === st.num
                      ? 'bg-[#F6710C] text-white shadow-xs'
                      : currentStep > st.num
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {currentStep > st.num ? '✓' : st.num}
                </div>
                <span
                  className={`text-xs font-medium ${
                    currentStep === st.num ? 'text-[#0F1014] font-bold' : 'text-gray-500'
                  }`}
                >
                  {st.title}
                </span>
                {st.num < 5 && <div className="w-6 h-[1px] bg-gray-300 mx-1" />}
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
              {!currentUser && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  className="px-3 py-1 bg-[#F6710C] text-white font-bold rounded-lg shrink-0"
                >
                  Iniciar Sesión
                </button>
              )}
            </div>
          )}

          {publishComplete ? (
            <div className="text-center py-10 space-y-4 max-w-lg mx-auto">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-[#0F1014]">
                ¡Tu Traspaso ha sido registrado con éxito!
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                {currentUser?.role === 'admin'
                  ? 'El negocio ya está publicado y visible en vivo en el catálogo.'
                  : 'Tu publicación quedó guardada en revisión. El administrador la aprobará a la brevedad desde el Panel CMS.'}
              </p>
              {requiresCFDI && (
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-xs text-gray-700">
                  Solicitud de Factura CFDI 4.0 registrada para <strong>{razonSocial || rfc}</strong>.
                </div>
              )}
              <button
                onClick={onClose}
                className="px-6 py-2.5 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-xl transition-colors"
              >
                Volver al Portal
              </button>
            </div>
          ) : (
            <>
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1">
                      Título Comercial del Anuncio *
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Restaurante Bistro con Licencia de Alcoholes en Polanco"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full text-xs border border-gray-300 rounded-lg p-2.5 focus:border-[#F6710C] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Giro / Categoría *</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5 focus:border-[#F6710C] focus:outline-none bg-white"
                      >
                        {activeCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Estado *</label>
                      <select
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5 focus:border-[#F6710C] focus:outline-none bg-white"
                      >
                        {MEXICAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Municipio / Alcaldía *</label>
                      <input
                        type="text"
                        placeholder="Ej. Cuauhtémoc, Zapopan, San Pedro..."
                        value={cityOrMunicipality}
                        onChange={(e) => setCityOrMunicipality(e.target.value)}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Colonia o Corredor</label>
                      <input
                        type="text"
                        placeholder="Ej. Roma Norte, Providencia..."
                        value={neighborhood}
                        onChange={(e) => setNeighborhood(e.target.value)}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                      />
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="confidentialCheck"
                      checked={isConfidentialLocation}
                      onChange={(e) => setIsConfidentialLocation(e.target.checked)}
                      className="accent-[#F6710C] w-4 h-4 mt-0.5"
                    />
                    <label htmlFor="confidentialCheck" className="text-xs text-amber-900 cursor-pointer">
                      <strong className="font-semibold block">Activar Modo de Máxima Confidencialidad:</strong>
                      Oculta la dirección exacta hasta que el comprador envíe una consulta validada.
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1">Descripción Detallada *</label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1">Motivo del Traspaso</label>
                    <input
                      type="text"
                      value={reasonForTransfer}
                      onChange={(e) => setReasonForTransfer(e.target.value)}
                      className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                    />
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Precio de Traspaso (MXN) *</label>
                      <input
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : '')}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Renta Mensual (MXN) *</label>
                      <input
                        type="number"
                        value={monthlyRent}
                        onChange={(e) => setMonthlyRent(e.target.value ? Number(e.target.value) : '')}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Ventas Mensuales (MXN)</label>
                      <input
                        type="number"
                        value={monthlySales}
                        onChange={(e) => setMonthlySales(e.target.value ? Number(e.target.value) : '')}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Utilidad Estimada (MXN)</label>
                      <input
                        type="number"
                        value={estimatedProfit}
                        onChange={(e) => setEstimatedProfit(e.target.value ? Number(e.target.value) : '')}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Superficie (m²)</label>
                      <input
                        type="number"
                        value={areaSqMeters}
                        onChange={(e) => setAreaSqMeters(e.target.value ? Number(e.target.value) : '')}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Empleados</label>
                      <input
                        type="number"
                        value={employeesCount}
                        onChange={(e) => setEmployeesCount(e.target.value ? Number(e.target.value) : '')}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Antigüedad (Años)</label>
                      <input
                        type="number"
                        value={businessAgeYears}
                        onChange={(e) => setBusinessAgeYears(e.target.value ? Number(e.target.value) : '')}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5 font-mono"
                      />
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={hasLiquorLicense} onChange={(e) => setHasLiquorLicense(e.target.checked)} className="accent-[#F6710C]" />
                      <span>Permiso de alcoholes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={hasTradeMark} onChange={(e) => setHasTradeMark(e.target.checked)} className="accent-[#F6710C]" />
                      <span>Marca registrada (IMPI)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={includesLegalEntity} onChange={(e) => setIncludesLegalEntity(e.target.checked)} className="accent-[#F6710C]" />
                      <span>Sociedad Anónima / RFC</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1">Inventario y Maquinaria Incluida:</label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="Agregar activo..."
                        value={newAssetInput}
                        onChange={(e) => setNewAssetInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addAsset())}
                        className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
                      />
                      <button
                        type="button"
                        onClick={addAsset}
                        className="px-3 py-2 bg-[#0F1014] hover:bg-[#F6710C] text-white text-xs font-bold rounded-lg flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Agregar
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto">
                      {assetsList.map((asset, i) => (
                        <div key={i} className="flex items-center justify-between bg-gray-50 px-3 py-1.5 rounded-md border border-gray-100 text-xs text-gray-700">
                          <span>• {asset}</span>
                          <button type="button" onClick={() => setAssetsList(assetsList.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-4">
                  <label className="block border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center hover:border-[#F6710C] transition-colors cursor-pointer bg-gray-50/50">
                    <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                    <div className="text-xs font-bold text-gray-800">
                      {uploading ? 'Subiendo fotografía a Supabase...' : 'Haz clic para subir fotografías (JPG, PNG, WebP máx. 5MB)'}
                    </div>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="O pega URL directa de imagen (https://...)"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      className="flex-1 text-xs border border-gray-300 rounded-lg p-2"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = sanitizeUrl(imageUrlInput);
                        if (clean) {
                          setSelectedImages((prev) => [...prev, clean]);
                          setImageUrlInput('');
                        }
                      }}
                      className="px-3 py-2 bg-[#0F1014] text-white text-xs font-bold rounded-lg"
                    >
                      Añadir URL
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {selectedImages.map((img, idx) => (
                      <div key={idx} className="aspect-[4/3] rounded-lg overflow-hidden border border-gray-200 relative">
                        <img src={img} alt="preview" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setSelectedImages(selectedImages.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 p-1 bg-black/70 text-white rounded"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">Tu Nombre Completo *</label>
                      <input
                        type="text"
                        value={sellerName}
                        onChange={(e) => setSellerName(e.target.value)}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-800 mb-1">WhatsApp de Contacto *</label>
                      <input
                        type="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2.5 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <label className={`p-3 rounded-xl border cursor-pointer flex items-center gap-2 ${sellerType === 'propietario' ? 'border-[#F6710C] bg-orange-50/40 font-semibold' : 'border-gray-200'}`}>
                      <input type="radio" name="sellerType" checked={sellerType === 'propietario'} onChange={() => setSellerType('propietario')} className="accent-[#F6710C]" />
                      <span>Propietario Directo</span>
                    </label>
                    <label className={`p-3 rounded-xl border cursor-pointer flex items-center gap-2 ${sellerType === 'broker' ? 'border-[#F6710C] bg-orange-50/40 font-semibold' : 'border-gray-200'}`}>
                      <input type="radio" name="sellerType" checked={sellerType === 'broker'} onChange={() => setSellerType('broker')} className="accent-[#F6710C]" />
                      <span>Broker / Agente Comercial</span>
                    </label>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="verifyCheck"
                      checked={requestVerification}
                      onChange={(e) => setRequestVerification(e.target.checked)}
                      className="accent-emerald-600 w-4 h-4 mt-0.5"
                    />
                    <label htmlFor="verifyCheck" className="text-xs text-emerald-900 cursor-pointer">
                      <strong className="font-bold flex items-center gap-1">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        Solicitar Insignia de "Publicación Verificada"
                      </strong>
                      <span className="block mt-0.5 text-emerald-800">
                        Nuestro equipo validará tus comprobantes antes de asignar el sello verificado.
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {currentStep === 5 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {activePlans.map((plan) => {
                      const isSelected = selectedPlan === plan.id;
                      return (
                        <div
                          key={plan.id}
                          onClick={() => setSelectedPlan(plan.id)}
                          className={`p-4 rounded-xl border cursor-pointer transition-all relative ${
                            isSelected
                              ? 'border-[#F6710C] ring-2 ring-[#F6710C] bg-orange-50/30'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          {plan.badge && (
                            <div className="text-[10px] font-bold text-[#F6710C] mb-1">
                              {plan.badge}
                            </div>
                          )}
                          <div className="font-bold text-sm text-[#0F1014]">{plan.name}</div>
                          <div className="text-xl font-extrabold text-[#F6710C] mt-1 font-mono">
                            {plan.priceLabel}
                          </div>
                          <div className="text-[11px] text-gray-600 mt-2 space-y-1">
                            {plan.features.map((feat, i) => (
                              <div key={i}>• {feat}</div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {currentPlanObj && currentPlanObj.priceMxn > 0 && (
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                      <div className="text-xs font-bold text-gray-800">Método de Pago Preferido:</div>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        {(['stripe', 'mercadopago', 'oxxo'] as const).map((pm) => (
                          <button
                            key={pm}
                            type="button"
                            onClick={() => setPaymentMethod(pm)}
                            className={`p-2.5 rounded-lg border text-center font-semibold ${
                              paymentMethod === pm
                                ? 'border-[#F6710C] bg-white text-[#F6710C]'
                                : 'border-gray-200 text-gray-600 bg-white/50'
                            }`}
                          >
                            {pm === 'stripe' ? 'Tarjeta (Stripe)' : pm === 'mercadopago' ? 'Mercado Pago' : 'Efectivo OXXO'}
                          </button>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-gray-200">
                        <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                          <input type="checkbox" checked={requiresCFDI} onChange={(e) => setRequiresCFDI(e.target.checked)} className="accent-[#F6710C]" />
                          <span>Requiero Factura Fiscal con CFDI 4.0 (México)</span>
                        </label>
                        {requiresCFDI && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                            <input type="text" placeholder="RFC" value={rfc} onChange={(e) => setRfc(e.target.value.toUpperCase())} className="text-xs border border-gray-300 rounded-lg p-2 font-mono" />
                            <input type="text" placeholder="Razón Social" value={razonSocial} onChange={(e) => setRazonSocial(e.target.value)} className="text-xs border border-gray-300 rounded-lg p-2" />
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {!publishComplete && (
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between shrink-0">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-200 rounded-lg"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Anterior
              </button>
            ) : (
              <div />
            )}

            {currentStep < 5 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-[#0F1014] hover:bg-[#F6710C] rounded-lg"
              >
                Siguiente Paso <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleFinalPublish}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold text-white bg-[#F6710C] hover:bg-[#e06206] disabled:opacity-60 rounded-lg shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isSubmitting ? 'Guardando en Supabase...' : 'Confirmar y Publicar Negocio'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
