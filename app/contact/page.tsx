import Link from 'next/link'
import { createCatalogueClient } from '@/lib/supabase/server'
import { StorefrontHeader } from '@/components/storefront-ui'
import { SITE_KEY } from '@/lib/site'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const storefrontFallback = {
  announcement: 'Serving homes & businesses across Nigeria.',
  utilityLinks: [['Track Order','/account'],['FAQ','/faq'],['Contact Us','/contact']] as [string,string][],
  social: { facebook: 'https://www.facebook.com/folusemporiumltd', instagram: '', tiktok: 'https://www.tiktok.com/@folusemporium25', youtube: '', linkedin: '', whatsapp: 'https://wa.me/2349168157255' },
  navigation: [['Home','/'],['Shop','/shop'],['Categories','/shop'],['About Us','/about'],['Our Story','/about#story'],['Blog','/blog'],['Careers','/careers'],['Contact Us','/contact']] as [string,string][]
}

export default async function ContactPage() {
  const supabase = await createCatalogueClient()
  const [{ data: storefrontContent }, { data: categories }] = await Promise.all([
    supabase.from('site_storefront_content').select('config').eq('site_key', SITE_KEY).maybeSingle(),
    supabase.from('categories').select('name,slug').eq('site_key', SITE_KEY).order('name'),
  ])
  const storefrontConfig = { ...storefrontFallback, ...((storefrontContent?.config ?? {}) as Partial<typeof storefrontFallback>) }
  const social = { ...storefrontFallback.social, ...((storefrontConfig.social ?? {}) as Partial<typeof storefrontFallback.social>) }
  const config = { ...storefrontConfig, social }

  return <main className="support-page">
    <StorefrontHeader config={config} categories={categories ?? []}/>
    <section className="section"><div className="container"><div className="eyebrow">We are here to help</div><h1>Contact us</h1><p>For product questions, delivery updates, wholesale enquiries, or support with an order, reach Folus Emporium Food through the channel most convenient for you.</p><div className="contact-options"><div className="contact-option"><b>Email us</b><a href="mailto:folusemporium@gmail.com">folusemporium@gmail.com</a><br/><a href="mailto:info@folusemporium.com">info@folusemporium.com</a></div><div className="contact-option"><b>Call us</b><a href="tel:+2349168157255">+234 916 815 7255</a></div><div className="contact-option"><b>Chat on WhatsApp</b><a href="https://wa.me/2349168157255">Start a WhatsApp chat</a></div><div className="contact-option"><b>Visit us</b><span>Alarere, Ibadan, Oyo State</span></div></div><h2>Before you contact us</h2><p>For an existing order, please have your order reference and the email address or phone number used at checkout ready. You can also review our <Link href="/faq">FAQs</Link>, <Link href="/shipping-policy">shipping policy</Link>, and <Link href="/return-policy">return policy</Link>.</p><h2>Legal & privacy</h2><p>Review our <Link href="/privacy-policy">Privacy Policy</Link> and <Link href="/terms-and-conditions">Terms & Conditions</Link> for information about customer data, website use, orders, payments and delivery.</p></div></section>
  </main>
}
