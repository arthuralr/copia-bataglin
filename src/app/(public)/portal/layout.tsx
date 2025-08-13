'use client';
import { SocialLinks } from '@/components/social-links';
import { ThemeToggle } from '@/components/theme-toggle';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { Button } from '@/components/ui/button';
import { Home, Shield } from 'lucide-react';
import Link from 'next/link';
import { FaWhatsapp } from 'react-icons/fa';
import { Footer } from '@/components/footer';
import Image from 'next/image';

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
             <Link href="/portal#servicos" className="hover:text-primary">Serviços</Link>
             <Link href="/portal/sobre" className="hover:text-primary">Sobre Nós</Link>
             <Link href="/portal/contato" className="hover:text-primary">Contato</Link>
          </nav>
          <div className="flex items-center gap-2">
            <SocialLinks />
            <Button asChild variant="default" className="hidden lg:inline-flex bg-green-500 hover:bg-green-600 text-white transition-transform duration-300 hover:scale-105">
                <Link href="https://wa.me/5551985632393" target="_blank">
                    <FaWhatsapp className="h-5 w-5 mr-2" />
                    Fale Conosco (51) 98563-2393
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
      
      <section className="relative w-full h-[400px] bg-cover bg-center bg-no-repeat">
          <Image
            src="https://gtiweb.site/banner.bataglin.png"
            alt="Atendimento personalizado"
            layout="fill"
            objectFit="cover"
            className="z-0"
            data-ai-hint="real estate agent handshake"
          />
          <div className="absolute inset-0 bg-black/70 z-10" />
          <div className="relative z-20 flex flex-col items-center justify-center h-full text-center text-white p-4">
              <h2 className="text-4xl font-bold font-display mb-4">Realize o sonho do imóvel próprio</h2>
              <p className="max-w-2xl text-lg mb-8">Nossa equipe de especialistas está pronta para oferecer o melhor atendimento, com a transparência e a segurança que você merece.</p>
              <Button asChild size="lg">
                  <Link href="/portal/contato">Entre em Contato Agora</Link>
              </Button>
          </div>
      </section>

      <Footer />
       <div className="py-6 md:px-8 md:py-0 border-t">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
           <SocialLinks />
           <Link href="/admin" className="text-sm text-muted-foreground hover:text-primary">
              Área do Corretor
           </Link>
        </div>
      </div>
    </div>
  );
}
