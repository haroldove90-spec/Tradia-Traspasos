import React, { useState } from 'react';
import {
  X,
  Lock,
  Mail,
  User,
  Phone,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  AtSign,
} from 'lucide-react';
import { supabase, isSupabaseConfigured, resolveLoginEmail } from '../lib/supabase';

interface AuthModalProps {
  onClose: () => void;
  onAuthSuccess: () => void;
  defaultMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  onAuthSuccess,
  defaultMode = 'login',
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);
  const [identifier, setIdentifier] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [rolePreference, setRolePreference] = useState<'comprador' | 'vendedor' | 'broker'>('vendedor');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!supabase || !isSupabaseConfigured) {
      setErrorMsg('Supabase no está configurado en las variables de entorno.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const resolvedEmail = await resolveLoginEmail(identifier);
        if (!resolvedEmail) {
          throw new Error('Ingresa tu usuario o correo electrónico.');
        }

        const { error } = await supabase.auth.signInWithPassword({
          email: resolvedEmail,
          password,
        });
        if (error) {
          if (error.message.toLowerCase().includes('invalid login credentials')) {
            throw new Error(
              'Usuario o contraseña incorrectos. Verifica tus datos o asegúrate de haber ejecutado el script SQL actualizado en Supabase.'
            );
          }
          throw error;
        }
        onAuthSuccess();
        onClose();
      } else {
        const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
        const { data, error } = await supabase.auth.signUp({
          email: registerEmail.trim(),
          password,
          options: {
            data: {
              username: cleanUsername || undefined,
              full_name: fullName.trim(),
              phone: phone.trim(),
              role: rolePreference,
            },
          },
        });
        if (error) throw error;
        if (data.session) {
          onAuthSuccess();
          onClose();
        } else {
          setSuccessMsg(
            'Cuenta creada correctamente. Si tu proyecto tiene confirmación por correo activa en Supabase, confirma tu correo y luego inicia sesión.'
          );
          setMode('login');
          setIdentifier(cleanUsername || registerEmail.trim());
        }
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo completar la autenticación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-[#0F1014] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#F6710C]" />
            <div>
              <h2 className="text-base font-bold">
                {mode === 'login' ? 'Acceso al Sistema' : 'Crear Cuenta'}
              </h2>
              <p className="text-[11px] text-gray-400">
                {mode === 'login'
                  ? 'Ingresa con tu nombre de usuario o correo'
                  : 'Registro protegido con Supabase Auth'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[85vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-xl border border-gray-200">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                mode === 'login' ? 'bg-white text-[#0F1014] shadow-xs' : 'text-gray-500'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all ${
                mode === 'register' ? 'bg-white text-[#0F1014] shadow-xs' : 'text-gray-500'
              }`}
            >
              Registrarse
            </button>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-3 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'login' ? (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Usuario o Correo Electrónico
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Ej. admin_1 o correo@empresa.com"
                    className="w-full text-xs border border-gray-300 rounded-lg py-2.5 pl-9 pr-3 focus:border-[#F6710C] focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <>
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
                      placeholder="Ej. Roberto García"
                      className="w-full text-xs border border-gray-300 rounded-lg py-2.5 pl-9 pr-3 focus:border-[#F6710C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Nombre de Usuario (para acceso rápido)
                  </label>
                  <div className="relative">
                    <AtSign className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_.-]/g, ''))}
                      placeholder="Ej. roberto_g"
                      className="w-full text-xs border border-gray-300 rounded-lg py-2.5 pl-9 pr-3 font-mono focus:border-[#F6710C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Correo electrónico
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="correo@tuempresa.com"
                      className="w-full text-xs border border-gray-300 rounded-lg py-2.5 pl-9 pr-3 focus:border-[#F6710C] focus:outline-none"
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
                      placeholder="10 dígitos"
                      className="w-full text-xs border border-gray-300 rounded-lg py-2.5 pl-9 pr-3 focus:border-[#F6710C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Perfil de cuenta
                  </label>
                  <select
                    value={rolePreference}
                    onChange={(e) => setRolePreference(e.target.value as any)}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5 bg-white focus:border-[#F6710C] focus:outline-none"
                  >
                    <option value="vendedor">Propietario / Vendedor</option>
                    <option value="broker">Broker / Corredor Comercial</option>
                    <option value="comprador">Comprador / Inversionista</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  className="w-full text-xs border border-gray-300 rounded-lg py-2.5 pl-9 pr-3 focus:border-[#F6710C] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#F6710C] hover:bg-[#e06206] disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-md transition-all"
            >
              {loading
                ? 'Validando acceso...'
                : mode === 'login'
                ? 'Entrar al Sistema'
                : 'Crear Cuenta'}
            </button>
          </form>

          {mode === 'login' && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-[11px] text-gray-600 leading-relaxed">
              Puedes acceder con tu <strong>nombre de usuario</strong> o con tu <strong>correo registrado</strong>. Los roles se gestionan desde el Panel Admin o en Supabase (<code className="font-mono">profiles.role</code>).
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
