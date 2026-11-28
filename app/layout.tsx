import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import './storefront-enhancements.css'
import './help/help.css'
import './shared-footer.css'
import './clickable-links.css'
import { CartProvider } from '@/components/cart-provider'
import { WishlistProvider } from '@/components/wishlist-provider'
import FloatingWhatsApp from '@/components/floating-whatsapp'
import GoogleAnalytics from '@/components/google-analytics'
import StorefrontFooter from '@/components/storefront-footer'
import AdminFormLoading from '@/components/admin-form-loading'
import FolusVA from '@/components/folus-va'

const site=process.env.NEXT_PUBLIC_SITE_URL || 'https://food.folusemporium.com'
const seoTitle="Folus Emporium Food | Nature's Goodness, Purely Yours"
const seoDescription='A growing Nigerian food and lifestyle business focused on making quality food products more convenient, dependable and accessible to households and businesses.'

export const metadata:Metadata={
  metadataBase:new URL(site),
  title:{default:seoTitle,template:'%s | Folus Emporium Food'},
  description:seoDescription,
  keywords:['Folus Emporium Food','Nigerian food products','plantain flour','poundo yam flour','beans powder','food processing Nigeria','pantry essentials'],
  alternates:{canonical:'/'},
  openGraph:{type:'website',url:site,siteName:'Folus Emporium Food',title:seoTitle,description:seoDescription,images:['/folus-emporium-circular-logo.png']},
  twitter:{card:'summary_large_image',title:seoTitle,description:seoDescription,images:['/folus-emporium-circular-logo.png']},
  robots:{index:true,follow:true},
  icons:{icon:[{url:'/icon.png',type:'image/png'}],shortcut:[{url:'/icon.png',type:'image/png'}],apple:[{url:'/apple-icon.png',type:'image/png'}]}
}

export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en-NG"><body><CartProvider><WishlistProvider>{children}<StorefrontFooter/><FolusVA/><FloatingWhatsApp/><AdminFormLoading/></WishlistProvider></CartProvider><GoogleAnalytics/><Analytics/></body></html>}
