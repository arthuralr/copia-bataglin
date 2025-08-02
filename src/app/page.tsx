import { ImageGalleryClientWrapper } from '@/components/image-gallery-client-wrapper';
import { Icons } from '@/components/icons';
import { Home } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
          <div className="flex gap-2 items-center">
            <Home className="h-8 w-8 text-primary" />
            <h1 className="font-headline text-2xl font-bold tracking-tight text-primary">
              ImageVerse
            </h1>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container py-8">
          <div className="flex flex-col items-center space-y-4 text-center">
            <h2 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
              Seu Universo de Imóveis
            </h2>
            <p className="max-w-[700px] text-muted-foreground md:text-xl">
              Adicione imóveis ao seu portfólio. É simples e rápido.
            </p>
          </div>
          <ImageGalleryClientWrapper />
        </div>
      </main>
      <footer className="py-6 md:px-8 md:py-0 border-t">
        <div className="container flex flex-col items-center justify-center gap-4 md:h-24 md:flex-row">
          <p className="text-center text-sm leading-loose text-muted-foreground">
            Construído com Next.js e Firebase.
          </p>
        </div>
      </footer>
    </div>
  );
}
