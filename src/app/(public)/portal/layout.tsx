'use client';
import { SocialLinks } from '@/components/social-links';
import { ThemeToggle } from '@/components/theme-toggle';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { Button } from '@/components/ui/button';
import { Home, Shield } from 'lucide-react';
import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';
import { Footer } from '@/components/footer';

export default function PublicPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
       <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/portal" className="flex gap-2 items-center">
            <Home className="h-8 w-8 text-primary" />
            <h1 className="font-display text-2xl font-bold tracking-tight text-primary">
              bataglin imoveis
            </h1>
          </Link>
          <nav className="hidden md:flex items-center gap-4 text-sm font-medium text-muted-foreground">
             <Link href="/portal/imoveis" className="hover:text-primary">Imóveis</Link>
             <Link href="/portal/sobre" className="hover:text-primary">Sobre Nós</Link>
             <Link href="/portal/contato" className="hover:text-primary">Contato</Link>
          </nav>
          <div className="flex items-center gap-2">
            <SocialLinks />
            <Button asChild variant="default" className="hidden lg:inline-flex bg-primary hover:bg-primary/90">
                <Link href="https://wa.me/51982892257" target="_blank">
                    <FaWhatsapp className="h-5 w-5 mr-2" />
                    Fale Conosco (51) 98289-2257
                </Link>
            </Button>
            <Button asChild>
                <Link href="/portal/vender">Anuncie seu Imóvel</Link>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <WhatsAppButton />
      <Footer />
       <div className="py-6 md:px-8 md:py-0 border-t">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
          <p className="text-center text-sm leading-loose text-muted-foreground">
            Construído com Next.js e Firebase.
          </p>
           <SocialLinks />
           <Link href="/admin" className="text-sm text-muted-foreground hover:text-primary">
              Área do Corretor
           </Link>
        </div>
      </div>
    </div>
  );
}
