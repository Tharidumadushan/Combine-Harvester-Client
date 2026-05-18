'use client';

import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

// Sits inside the layout — silently redirects to the user's preferred locale
// if the current URL locale doesn't match their saved preference.
export const LocaleSync: React.FC = () => {
  const { user, loading } = useAuth();
  const currentLocale     = useLocale();
  const router            = useRouter();
  const pathname          = usePathname();

  useEffect(() => {
    // Wait until auth is resolved and user data is available
    if (loading || !user) return;

    const preferredLocale = user.UserProfile.language_preference ?? 'en';

    // Only redirect if the URL locale doesn't match the user's preference
    if (preferredLocale !== currentLocale) {
      const newPath = pathname.replace(/^\/(en|si)/, `/${preferredLocale}`);
      router.replace(newPath);
    }
  }, [user, loading, currentLocale, pathname, router]);

  // This component renders nothing — it only performs navigation side effects
  return null;
};