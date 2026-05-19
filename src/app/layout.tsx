// // src/app/[locale]/layout.tsx

// import { AuthProvider } from "@/context/AuthContext";
// import { NextIntlClientProvider } from "next-intl";
// import { getMessages } from "next-intl/server";
// import "./globals.css";
// import { Toaster } from "react-hot-toast";
// import { LocaleSync } from "@/components/Dashboards/Common/LocaleSync";

// export default async function RootLayout({
//   children,
//   params,
// }: {
//   children: React.ReactNode;
//   params: Promise<{ locale: string }>;
// }) {

//   const { locale } = await params;

//   const locales = ["en", "si"];

//   if (!locales.includes(locale)) {
//     // return (
//     //   <html>
//     //     <body>
//     //       <h1>Invalid Locale</h1>
//     //     </body>
//     //   </html>
//     // );
//   }

//   const messages = await getMessages();

//   return (
//     <html lang={locale}>
//       <body className="antialiased">
//         <NextIntlClientProvider messages={messages}>
//           <AuthProvider>
//             <LocaleSync />
//             {children}
//             <Toaster position="top-center" reverseOrder={false} />
//           </AuthProvider>
//         </NextIntlClientProvider>
//       </body>
//     </html>
//   );
// }

import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}