// src/i18n.ts
import { getRequestConfig } from 'next-intl/server';
import {cookies} from 'next/headers';

export default getRequestConfig(async ({ requestLocale }) => {
  // requestLocale reads the [locale] segment from the URL automatically
  // Falls back to 'en' if somehow undefined
  const locale = (await requestLocale) ?? 'en';
  // const store = await cookies();
  // const locale = store.get('locale')?.value || 'en';

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});