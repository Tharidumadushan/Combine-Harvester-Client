// src/i18n/request.ts
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

// Define your supported locales clearly
const locales = ['en', 'si'];

export default getRequestConfig(async ({ locale }) => {
  // 1. Ensure locale is valid, otherwise show 404
  if (!locales.includes(locale as string)) {
    notFound();
  }

  return {
    // 2. We use 'as string' to tell TS that at this point, 
    // locale is definitely a string and not undefined.
    locale: locale as string, 
    
    // 3. Dynamic import of your JSON dictionary
    messages: (await import(`../../messages/${locale}.json`)).default
  };
});