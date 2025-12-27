import React from 'react';
import Header from '../../components/Common/Header';
import Footer from '@/components/Common/Footer';

interface LayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: LayoutProps) {
  const style = { 
          backgroundImage: 'url("/paddy-bg-soft2.jpeg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
        
  return (
    <div className=" inset-0 -z-10 bg-aswenna-cream" >
      
      <Header/>
      <main className="flex-grow bg-slate-50 p-4 md:p-8" style={style}>
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      <Footer/>
    </div>
  );
}