// src/app/[locale]/layout.tsx
import { AuthProvider } from "@/context/AuthContext";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import "../app/globals.css"
import { Toaster } from "react-hot-toast";
import { LocaleSync } from "@/components/Dashboards/Common/LocaleSync";

export default async function RootLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  
  // 1. Define supported locales again for a quick safety check
  const locales = ['en', 'si'];
  console.log(locale)
  if (!locales.includes(locale)) {
    // Return a plain error or a basic div instead of notFound()
    //return <html><body><h1>Invalid Locale</h1></body></html>;
  }

  // 2. Fetch messages without the bailing try/catch notFound
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className="antialiased">
        <NextIntlClientProvider  messages={messages}>
          <AuthProvider>
            <LocaleSync />
            {children}
            <Toaster position="top-center" reverseOrder={false} />
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}