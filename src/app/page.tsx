import ProductGrid from '@/components/ProductGrid';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* Fixed Header */}
      <div className="sticky top-0 z-50 w-full">
        <Header />
      </div>
      
      {/* Hero Section - with top padding to create space below navbar */}
      <section className="relative w-full h-[80vh] sm:h-[85vh] md:h-[85vh] lg:h-[85vh] min-h-[550px] overflow-hidden pt-8 sm:pt-10 md:pt-12">
        {/* Image Background */}
        <div className="absolute inset-0 w-full h-full">
          <video
            src="/videocover.mp4"
            className="object-cover object-center w-full h-full"
            autoPlay
            muted
            loop
            playsInline
          />
        </div>
        
        {/* Hero Content - centered overlay text and CTA button */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center">
          <div className="text-center px-4 sm:px-6 max-w-4xl mx-auto">
            <h1 className="font-montserrat font-extrabold tracking-[0.2em] 
                          text-3xl sm:text-4xl md:text-5xl lg:text-6xl
                          bg-gradient-to-r from-white via-yellow to-white bg-clip-text text-transparent
                          drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]
                          animate-gradient mb-8 md:mb-10">
              LA MASIA STORE
            </h1>
            
            {/* Shop Now Button */}
            <Link 
              href="/products" 
              className="inline-block px-8 py-4 sm:px-10 sm:py-5 bg-yellow text-navy font-bold 
                       text-lg sm:text-xl md:text-2xl uppercase tracking-wider rounded-md 
                       hover:bg-white hover:text-navy transition-all duration-300 
                       shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              SHOP NOW
            </Link>
          </div>
        </div>
        
        {/* Bottom accent stripe */}
        <div className="absolute bottom-0 left-0 w-full h-4 md:h-6 bg-gradient-to-r from-navy via-maroon to-yellow"></div>
      </section>
      
      <div className="container-custom py-12">
        <ProductGrid />
      </div>
      <Footer />
    </main>
  );
} 