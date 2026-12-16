import { site } from "@/lib/site.mjs"
import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { productCategories } from '@/lib/products'

export const metadata: Metadata = {
  icons: { icon: "/generated/logo.webp" },
  robots: { index: site.indexable, follow: site.indexable },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <Header
          categories={productCategories.map(({ id, name }) => ({
            name: name.en || id,
            href: `/products/${id}`,
          }))}
        />
        <main>{children}</main>
        <Footer />
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  )
}
