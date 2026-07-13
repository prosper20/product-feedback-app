import '@/styles/globals.css'
import { cn } from '@/lib/utils'
import type { Metadata } from 'next'
import { DM_Sans } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import { Toaster } from 'react-hot-toast'

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: 'Japahub Feedback',
  description:
    'Share ideas, report bugs, and help shape the future of Japahub.',
  icons: [
    { rel: 'icon', url: '/favicon.ico' },
    { rel: 'icon', type: 'image/svg+xml', url: '/favicon.svg' },
  ],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={cn(dmSans.className)}>
          <Toaster position="top-center" />
          {children}
        </body>
      </html>
    </ClerkProvider>
  )
}
