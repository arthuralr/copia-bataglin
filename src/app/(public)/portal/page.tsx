'use client';
import { PublicGallery } from '@/components/public-gallery';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRight, Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { HeroCarousel } from '@/components/hero-carousel';

export default function PortalHomePage() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchType, setSearchType] = useState('venda');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (searchQuery) params.set('q', searchQuery);
        if (searchType) params.set('transaction', searchType);
        router.push(`/portal/imoveis?${params.toString()}`);
    }

    return (
    <>
      <section className="relative w-full h-[550px]">
        <HeroCarousel />
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-10 p-4">
             <div className="flex flex-col items-center space-y-4 text-center">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline text-white">
                  Encontre o Imóvel dos Seus Sonhos
                </h1>
                <p className="mx-auto max-w-[700px] text-gray-200 md:text-xl">
                  A Bataglin Imóveis ajuda você a encontrar o lugar perfeito para chamar de lar.
                </p>
            </div>
            <div className="mx-auto mt-8 w-full max-w-4xl">
                <div className="bg-background/80 backdrop-blur-sm border-white/20 rounded-lg">
                    <CardContent className="p-4 md:p-6">
                        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-grow">
                            <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <Input 
                                    id="search"
                                    name="search"
                                    className="pl-10 h-12"
                                    placeholder="Busque por cidade, bairro ou referência..." 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                        <Select value={searchType} onValueChange={setSearchType}>
                                <SelectTrigger className="h-12 w-full sm:w-40">
                                    <SelectValue placeholder="Tipo" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="venda">Comprar</SelectItem>
                                    <SelectItem value="aluguel">Alugar</SelectItem>
                                </SelectContent>
                        </Select>
                        <Button type="submit" size="lg" className="h-12">
                            <Search className="mr-2 h-5 w-5" />
                            Buscar
                        </Button>
                        </form>
                    </CardContent>
                </div>
            </div>
        </div>
      </section>

      <section className="py-12 md:py-20">
         <div className="container">
            <div className="flex flex-col items-center space-y-4 text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">
                    Imóveis em Destaque
                </h2>
                <p className="max-w-[700px] text-muted-foreground md:text-xl">
                    Confira as últimas novidades em nosso portfólio.
                </p>
            </div>
            <PublicGallery showFilters={false} initialLimit={6} />
             <div className="text-center mt-12">
                <Button asChild variant="outline" size="lg">
                    <Link href="/portal/imoveis">
                        Ver Todos os Imóveis <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
            </div>
         </div>
      </section>
      
      <section className="w-full py-12 md:py-24 bg-muted/40">
        <div className="container">
            <div className="grid gap-10 sm:grid-cols-2 items-center">
                <div className="space-y-4">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">Quer Vender ou Alugar seu Imóvel?</h2>
                    <p className="text-muted-foreground text-lg">
                        Deixe seu imóvel nas mãos de quem entende do assunto. Oferecemos avaliação gratuita e a melhor visibilidade do mercado para o seu patrimônio.
                    </p>
                    <Button asChild size="lg">
                        <Link href="/portal/vender">Anuncie seu Imóvel</Link>
                    </Button>
                </div>
                 <div className="space-y-4">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">Fale com um Especialista</h2>
                    <p className="text-muted-foreground text-lg">
                       Nossa equipe de corretores está pronta para te ajudar a encontrar as melhores oportunidades, oferecendo um atendimento personalizado e transparente.
                    </p>
                     <Button asChild size="lg" variant="secondary">
                        <Link href="/portal/contato">Fale com um Corretor</Link>
                    </Button>
                </div>
            </div>
        </div>
      </section>
    </>
  );
}
