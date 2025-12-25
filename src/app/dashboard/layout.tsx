import React from 'react';
import Header from '../../components/common/Header';
import Footer from '@/components/common/Footer';

interface LayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: LayoutProps) {
  return (
    <div className="flex flex-col min-h-screen font-sans">
        <Header/>
      <main className="flex-grow bg-slate-50 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      <Footer/>
    </div>
  );
}