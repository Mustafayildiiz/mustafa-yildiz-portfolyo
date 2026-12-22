import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import './styles.css'

const title = 'Mustafa Yıldız · Portfolyo'
const description = 'Mustafa Yıldız: yazılım mühendisliği öğrencisi. Fissio, Yankı, Sezgen, İNÜ-SKOP ve NotchGlow projeleri, deneyim ve iletişim.'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: '#0f0f0f',
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')),
  title,
  description,
  icons: { icon: '/favicon.svg' },
  openGraph: { title, description, type: 'website', locale: 'tr_TR', images: ['/og.jpg'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og.jpg'] },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="tr" suppressHydrationWarning>
    <body className="min-h-dvh bg-canvas text-ink antialiased">
      <div id="root" tabIndex={-1}>{children}</div>
    </body>
  </html>
}
