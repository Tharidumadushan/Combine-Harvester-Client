// Updated LanguageSwitcher.tsx
'use client';

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { useTransition } from 'react';
import api from '@/services/api';
import { useAuth } from '@/context/AuthContext';

export const LanguageSwitcher: React.FC = () => {
  const locale                     = useLocale();
  const router                     = useRouter();
  const pathname                   = usePathname();
  const [pending, startTransition] = useTransition();
  const { user, setUser }          = useAuth();

  const switchTo = async (newLocale: string) => {
    if (newLocale === locale) return;

    // 1. Persist preference to the backend so LocaleSync uses it next login
    if (user) {
      try {
        await api.put('/users/me', { language_preference: newLocale });
        // Update local auth context so LocaleSync doesn't fight the switcher
        setUser({ ...user, language_preference: newLocale });
      } catch {
        // Non-fatal — locale change still works even if save fails
        console.warn('Could not save language preference');
      }
    }

    // 2. Navigate to the same page under the new locale prefix
    const newPath = pathname.replace(/^\/(en|si)/, `/${newLocale}`);
    startTransition(() => {
      router.push(newPath);
    });
  };

  return (
    <div className="flex items-center gap-1 bg-white/15 border border-white/25 rounded-full p-1">
      {(['en', 'si'] as const).map((loc) => (
        <button
          key={loc}
          onClick={() => switchTo(loc)}
          disabled={pending}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors disabled:opacity-60 ${
            locale === loc
              ? 'bg-white text-[#3B6D11]'
              : 'text-white/70 hover:text-white'
          }`}
        >
          {loc === 'en' ? 'EN' : 'සිං'}
        </button>
      ))}
    </div>
  );
};