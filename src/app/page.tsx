import { HeroCarousel } from '@/components/hero-carousel';
import { PublicGallery } from '@/components/public-gallery';
import { SocialLinks } from '@/components/social-links';
import { ThemeToggle } from '@/components/theme-toggle';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { Home, Shield } from 'lucide-react';
import Link from 'next/link';
import { ContactForm } from '@/components/contact-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex gap-2 items-center">
            <Home className="h-8 w-8 text-primary" />
            <h1 className="font-headline text-2xl font-bold tracking-tight text-primary">
              bataglin imoveis
            </h1>
          </Link>
          <div className="flex items-center gap-2">
            <SocialLinks />
            <Link href="/admin" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary">
              <Shield className="h-5 w-5" />
              Painel do Corretor
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="flex-1">
        <HeroCarousel />
        <div className="container py-8">
          <div className="flex flex-col items-center space-y-4 text-center">
            <h2 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
              Seu Universo de Imóveis
            </h2>
            <p className="max-w-[700px] text-muted-foreground md:text-xl">
              Encontre o imóvel dos seus sonhos. Explore nossa galeria de propriedades.
            </p>
          </div>
          <PublicGallery />
        </div>
        
        <section className="w-full py-12 md:py-24 bg-muted/40">
            <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
                <div className="max-w-3xl mx-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl font-headline">
                                Entre em Contato
                            </CardTitle>
                            <CardDescription className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                                Não encontrou o que procurava? Deixe sua mensagem e nós te ajudaremos a encontrar o imóvel ideal.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ContactForm />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>

      </main>
       <WhatsAppButton />
      <footer className="py-6 md:px-8 md:py-0 border-t">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
          <p className="text-center text-sm leading-loose text-muted-foreground">
            Construído com Next.js e Firebase.
          </p>
           <SocialLinks />
        </div>
      </footer>
    </div>
  );
}
