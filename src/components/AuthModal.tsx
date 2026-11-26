import React, { useState } from 'react';
import {
  X,
  Lock,
  User,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { supabase, isSupabaseConfigured, resolveLoginEmail } from '../lib/supabase';

interface AuthModalProps {
  onClose: () => void;
  onAuthSuccess: (authUser?: {
    id: string;
    email?: string;
    created_at?: string;
    user_metadata?: Record<string, any>;
  }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  onAuthSuccess,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!supabase || !isSupabaseConfigured) {
      setErrorMsg('Supabase no está configurado en las variables de entorno.');
      return;
    }

    if (!username.trim()) {
      setErrorMsg('Ingresa tu nombre de usuario.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      const resolvedEmail = await resolveLoginEmail(username);
      if (!resolvedEmail) {
        throw new Error('Ingresa tu usuario para acceder.');
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: resolvedEmail,
        password,
      });

      if (error) {
        const msg = error.message.toLowerCase();
        if (msg.includes('invalid api key')) {
          throw new Error(
            'Clave API de Supabase inválida. Verifica que VITE_SUPABASE_ANON_KEY en Vercel o tu entorno coincida exactamente con la Publishable/Anon Key de Supabase (sin comillas ni espacios) y vuelve a desplegar.'
          );
        }
        if (msg.includes('invalid login credentials')) {
          throw new Error(
            'Usuario o contraseña incorrectos. Verifica tus datos o confirma haber ejecutado el script SQL en Supabase.'
          );
        }
        throw error;
      }

      onAuthSuccess(data.user ?? undefined);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-[#0F1014] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#F6710C]" />
            <div>
              <h2 className="text-base font-bold">Acceso al Sistema</h2>
              <p className="text-[11px] text-gray-400">
                Ingresa tus credenciales para abrir el panel
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Usuario
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ingresa tu usuario"
                  className="w-full text-sm border border-gray-300 rounded-xl py-2.5 pl-9 pr-3 focus:border-[#F6710C] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  className="w-full text-sm border border-gray-300 rounded-xl py-2.5 pl-9 pr-10 focus:border-[#F6710C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-2 p-1 text-gray-400 hover:text-[#0F1014] rounded-md transition-colors"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#F6710C] hover:bg-[#e06206] disabled:opacity-60 text-white text-sm font-bold rounded-xl shadow-md transition-all"
            >
              {loading ? 'Validando acceso...' : 'Entrar al Panel'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
