import type { Metadata } from 'next'
import './globals.css'
import { ProductProvider } from '@/context/ProductContext'
import ReviewSidebar from '@/components/ReviewSidebar'
import Script from 'next/script'
import FacebookPixel from '@/components/FacebookPixel'
import ClarityTracker from '@/components/ClarityTracker'

export const metadata: Metadata = {
  title: 'La Masia Store',
  description: 'Online shopping for La Masia products',
  icons: {
    icon: [
      { url: '/logo.jpg', sizes: '32x32', type: 'image/jpeg' },
      { url: '/logo.jpg', sizes: '48x48', type: 'image/jpeg' },
      { url: '/logo.jpg', sizes: '96x96', type: 'image/jpeg' }
    ],
    apple: { url: '/logo.jpg', sizes: '180x180', type: 'image/jpeg' }
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        {/* Favicon */}
        <link rel="icon" href="/logo.jpg" sizes="180x180" type="image/jpeg" />

        {/* Microsoft Clarity tracking */}
        <Script
          id="clarity"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "s8m303zkvb");`
          }}
        />

        {/* Raw Meta Pixel fallback code */}
        <script dangerouslySetInnerHTML={{ __html: `
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '1148388236121525');
          fbq('track', 'PageView');
        `}} />
        <noscript>
          <img height="1" width="1" style={{display:'none'}}
            src="https://www.facebook.com/tr?id=1148388236121525&ev=PageView&noscript=1" alt="fb-pixel" />
        </noscript>

        {/* Facebook Pixel - Initialize and track PageView */}
        <Script
          id="facebook-pixel-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              fbq('init', '1898500000936435');
              fbq('track', 'PageView');
            `
          }}
        />
      </head>
      <body className="font-inter min-h-screen">
        <FacebookPixel />
        <ClarityTracker />
        <ProductProvider>
          <ReviewSidebar />
          {children}
        </ProductProvider>
      </body>
    </html>
  )
}
