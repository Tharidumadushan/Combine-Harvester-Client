import Footer from '@/components/Common/Footer';
import Header from '@/components/Common/Header';


interface LayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: LayoutProps) {
  const style = { 
          backgroundImage: 'url("/paddy-bg-soft2.jpeg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
        //flex-grow bg-slate-50 p-4 md:p-8
        //max-w-7xl mx-auto
  return (
    <div className=" inset-0 -z-10 bg-aswenna-cream" >
      <Header/>
      <main  style={style}>
          {children}
      </main>
      <Footer/>
    </div>
  );
}