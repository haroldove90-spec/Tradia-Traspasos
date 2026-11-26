import React, { useState, useEffect } from 'react';
import {
  Camera,
  Save,
  User,
  AtSign,
  Phone,
  Lock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { UserProfile } from '../types/traspaso';
import { uploadMediaFile } from '../lib/supabase';
import { updateOwnPasswordDb } from '../services/supabaseData';

interface UserProfilePanelProps {
  currentUser: UserProfile;
  onUpdateProfile: (updates: {
    fullName: string;
    username?: string;
    phone: string;
    bio?: string;
    avatarUrl?: string;
  }) => Promise<void>;
}

export const UserProfilePanel: React.FC<UserProfilePanelProps> = ({
  currentUser,
  onUpdateProfile,
}) => {
  const [fullName, setFullName] = useState(currentUser.fullName || '');
  const [username, setUsername] = useState(currentUser.username || '');
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || '');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setFullName(currentUser.fullName || '');
    setUsername(currentUser.username || '');
    setPhone(currentUser.phone || '');
    setBio(currentUser.bio || '');
    setAvatarUrl(currentUser.avatarUrl || '');
  }, [currentUser]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4500);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    const res = await uploadMediaFile(file, 'avatars');
    setUploadingAvatar(false);

    if (res.error) {
      showMsg('err', res.error);
    } else if (res.url) {
      setAvatarUrl(res.url);
      try {
        await onUpdateProfile({
          fullName: fullName || currentUser.fullName,
          username: username || currentUser.username,
          phone: phone || currentUser.phone,
          bio,
          avatarUrl: res.url,
        });
        showMsg('ok', 'Foto de perfil subida y guardada en Supabase Storage.');
      } catch (err: any) {
        showMsg('err', err?.message || 'La imagen se subió pero no se pudo actualizar el perfil.');
      }
    }
    e.target.value = '';
  };

  const handleRemoveAvatar = async () => {
    setAvatarUrl('');
    try {
      await onUpdateProfile({
        fullName,
        username,
        phone,
        bio,
        avatarUrl: '',
      });
      showMsg('ok', 'Foto de perfil eliminada.');
    } catch (err: any) {
      showMsg('err', err?.message || 'Error al quitar la foto de perfil.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await onUpdateProfile({
        fullName,
        username,
        phone,
        bio,
        avatarUrl,
      });
      showMsg('ok', 'Datos de tu perfil actualizados correctamente en Supabase.');
    } catch (err: any) {
      showMsg('err', err?.message || 'No se pudo actualizar el perfil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showMsg('err', 'La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showMsg('err', 'Las contraseñas no coinciden.');
      return;
    }
    setSavingPassword(true);
    try {
      await updateOwnPasswordDb(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      showMsg('ok', 'Contraseña actualizada con éxito.');
    } catch (err: any) {
      showMsg('err', err?.message || 'No se pudo cambiar la contraseña.');
    } finally {
      setSavingPassword(false);
    }
  };

  const initials = (fullName || username || currentUser.email || 'U')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Avatar Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col items-center text-center space-y-4">
          <div className="relative">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName || currentUser.email}
                className="w-28 h-28 rounded-full object-cover border-4 border-gray-100 shadow-md"
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-[#0F1014] text-white flex items-center justify-center text-2xl font-extrabold border-4 border-gray-100 shadow-md">
                {initials}
              </div>
            )}

            <label
              title="Subir nueva foto de perfil"
              className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-[#F6710C] hover:bg-[#e06206] text-white flex items-center justify-center shadow-lg cursor-pointer transition-transform active:scale-95"
            >
              <Camera className="w-4 h-4" />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <h3 className="text-base font-bold text-[#0F1014]">
              {fullName || username || 'Sin nombre'}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">{currentUser.email}</p>
            <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F1014] text-white text-[11px] font-bold capitalize">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F6710C]" />
              Rol: {currentUser.role}
            </div>
          </div>

          <div className="w-full pt-3 border-t border-gray-100 flex flex-col gap-2">
            <label className="w-full py-2 px-3 bg-gray-100 hover:bg-gray-200 text-[#0F1014] text-xs font-bold rounded-xl cursor-pointer transition-colors text-center">
              {uploadingAvatar ? 'Subiendo a Supabase...' : 'Seleccionar foto desde dispositivo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
            {avatarUrl && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="w-full py-1.5 text-[11px] font-semibold text-red-600 hover:bg-red-50 rounded-lg flex items-center justify-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Quitar foto actual
              </button>
            )}
            <p className="text-[10px] text-gray-400">
              Formatos JPG, PNG o WebP (máx. 5 MB). Guardado directo en Supabase Storage.
            </p>
          </div>
        </div>

        {/* Profile Information & Password Forms */}
        <div className="lg:col-span-2 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4"
          >
            <h3 className="text-sm font-bold text-[#0F1014]">Información de Mi Perfil</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Nombre completo
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full text-xs border border-gray-300 rounded-lg py-2.5 pl-9 pr-3 focus:border-[#F6710C] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Usuario de acceso
                </label>
                <div className="relative">
                  <AtSign className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_.-]/g, ''))}
                    placeholder="ej. haroldo90"
                    className="w-full text-xs border border-gray-300 rounded-lg py-2.5 pl-9 pr-3 font-mono focus:border-[#F6710C] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Teléfono / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+52 55 0000 0000"
                    className="w-full text-xs border border-gray-300 rounded-lg py-2.5 pl-9 pr-3 focus:border-[#F6710C] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Correo registrado (solo lectura)
                </label>
                <input
                  type="email"
                  disabled
                  value={currentUser.email}
                  className="w-full text-xs border border-gray-200 bg-gray-50 text-gray-500 rounded-lg py-2.5 px-3"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Biografía / Empresa / Cargo
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Ej. Director comercial especializado en traspasos y franquicias..."
                className="w-full text-xs border border-gray-300 rounded-lg p-2.5 focus:border-[#F6710C] focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#F6710C] hover:bg-[#e06206] disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-sm"
              >
                <Save className="w-4 h-4" />
                {savingProfile ? 'Guardando...' : 'Guardar Perfil'}
              </button>
            </div>
          </form>

          <form
            onSubmit={handleUpdatePassword}
            className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4"
          >
            <h3 className="text-sm font-bold text-[#0F1014] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#F6710C]" />
              Seguridad: Cambiar Contraseña
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Nueva contraseña
                </label>
                <input
                  type="password"
                  minLength={6}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 focus:border-[#F6710C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Confirmar contraseña
                </label>
                <input
                  type="password"
                  minLength={6}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repite tu contraseña"
                  className="w-full text-xs border border-gray-300 rounded-lg p-2.5 focus:border-[#F6710C] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingPassword}
                className="px-4 py-2 bg-[#0F1014] hover:bg-[#F6710C] disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors"
              >
                {savingPassword ? 'Actualizando...' : 'Actualizar Contraseña'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
