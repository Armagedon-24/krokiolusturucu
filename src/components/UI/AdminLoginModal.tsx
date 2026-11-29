import React, { useState, useEffect } from 'react';
import { X, KeyRound, Loader2 } from 'lucide-react';
import { withBase } from '../../utils/assetMigration';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (password: string) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isValidating) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isValidating, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPassword = password.trim();
    if (!cleanPassword || isValidating) return;

    setIsValidating(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/verify-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: cleanPassword }),
      });

      const data = await response.json().catch(() => null);

      if (response.ok && (data?.ok === true || data?.success === true || data === null)) {
        onLogin(cleanPassword);
        setPassword('');
        setErrorMsg(null);
        onClose();
      } else {
        setErrorMsg(data?.error || `GİRİŞ BAŞARISIZ (KOD: ${response.status})`);
      }
    } catch (err) {
      console.error('Giriş hatası:', err);
      setErrorMsg('SUNUCUYA ULAŞILAMADI!');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-[#1a1a1a] border border-[#333] rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-4 border-b border-[#2a2a2a] bg-[#242424]">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 flex items-center justify-center shrink-0">
              <img src={withBase('/logo.webp')} className="w-full h-full object-contain" alt="Logo" />
            </div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">ADMİN GİRİŞİ</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="text-gray-500 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">
              ADMİN ŞİFRESİ
            </label>
            <div className="relative">
              <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                autoFocus
                disabled={isValidating}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full bg-[#111] border ${errorMsg ? 'border-red-500' : 'border-[#333]'} rounded-lg py-3 pl-10 pr-4 text-white text-sm outline-none focus:border-[#F5C518] transition-all disabled:opacity-50`}
              />
            </div>
            {errorMsg && (
              <p className="text-red-500 text-[10px] font-bold mt-1 text-center animate-bounce">
                {errorMsg}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isValidating}
            className="w-full bg-[#F5C518] hover:bg-[#d4a017] text-black font-black py-3 rounded-lg transition-all shadow-lg active:scale-95 text-sm tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isValidating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>DOĞRULANIYOR...</span>
              </>
            ) : (
              <span>GİRİŞ YAP</span>
            )}
          </button>
        </form>

        <div className="p-3 bg-[#111] border-t border-[#2a2a2a] text-center">
          <p className="text-[9px] text-gray-600 font-medium">
            Kroki Oluşturucu V2 - Güvenli Erişim
          </p>
        </div>
      </div>
    </div>
  );
};
