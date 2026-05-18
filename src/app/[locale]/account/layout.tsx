import Footer from '@/components/Dashboards/Common/Footer';
import Header from '@/components/Dashboards/Common/Header';


interface LayoutProps {
  children: React.ReactNode;
}

export default function AccountPageLayout({ children }: LayoutProps) {
  const style = { 
          backgroundImage: 'url("/paddy-bg-soft2.jpeg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
  return (
    <div className="min-h-screen flex flex-col bg-aswenna-cream" >
      <Header/>
      <main className="flex-grow"  style={style}>
          {children}
      </main>
      <Footer/>
    </div>
  );
}