import type { Metadata } from "next";
import { ReactNode } from 'react'
import { Inter } from 'next/font/google'
import { Providers } from '@/lib/providers'
import { NuqsAdapter } from 'nuqs/adapters/next/app'

import "./globals.css";

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter'
})

export const metadata: Metadata = {
  title: "AetherAI - Car Rental Management Platform",
  description: "Your complete car rental management solution for operators, guests, vendors, and investors.",
};

// This function could fetch data from server and pass it as initialState
// to hydrate the store on the server-side
async function getInitialState() {
  // For example:
  // const data = await fetchSomeServerData();
  // return { user: data.user };
  
  // For now, return an empty object
  return {};
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  // Get initial state for the store (SSR data)
  const initialState = await getInitialState();
  
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} antialiased min-h-screen`}
        suppressHydrationWarning
      >
        <div id="modal-root" />
        <NuqsAdapter>
          {/* Using our Providers component that includes StoreProvider, QueryClientProvider, and ApiAuthConnector */}
          <Providers initialState={initialState}>
            {children}
          </Providers>
        </NuqsAdapter>
      </body>
    </html>
  );
}
