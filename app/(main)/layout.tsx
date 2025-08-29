import { Header } from "@/components/layout/Header/Header";
import { Footer } from "@/components/layout/Footer/Footer";
import { ReactNode } from 'react'

export default function MainLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
} 