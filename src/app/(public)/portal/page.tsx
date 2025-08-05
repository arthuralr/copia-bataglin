'use client';
import { PublicGallery } from '@/components/public-gallery';
import { SearchForm } from '@/components/search-form';
import { Button } from '@/components/ui/button';
import { ArrowRight, FileCheck, Handshake, Home, FilePenLine, FileText, Scale } from 'lucide-react';
import Link from 'next/link';

export default function PortalHomePage() {
    
    const services = [
    {
      icon: FileCheck,
      title: 'Regularização De Imóveis',
      description: 'Legalizamos imóveis com documentação irregular, garantindo segurança jurídica e possibilidade de negociação futura.',
    },
    {
      icon: Handshake,
      title: 'Contrato De Compra E Venda',
      description: 'Preparamos contratos claros e personalizados, assegurando os direitos e deveres de ambas as partes na negociação.',
    },
    {
      icon: Home,
      title: 'Condomínio E Loteamentos',
      description: 'Cuidamos da criação e regularização completa de empreendimentos, desde o projeto até o registro das unidades.',
    },
    {
      icon: FilePenLine,
      title: 'Retificação De Matrículas',
      description: 'Corrigimos dados incorretos ou incompletos no registro de imóveis, adequando a matrícula à realidade do imóvel.',
    },
    {
      icon: FileText,
      title: 'Usucapião',
      description: 'Viabilizamos o reconhecimento legal da posse contínua, garantindo a titularidade formal do imóvel ao ocupante.',
    },
    {
      icon: Scale,
      title: 'Adjudicação Compulsória',
      description: 'Realizamos a transferência judicial da propriedade quando o vendedor se recusa a formalizar a escritura após o pagamento.',
    },
  ];


    return (
    <>
      <section 
        className="relative w-full h-[550px] overflow-hidden"
      >
        <video 
            autoPlay 
            loop 
            muted 
            className="absolute top-0 left-0 w-full h-full object-cover z-0"
        >
            <source src="https://gtiweb.site/videobataglin.mp4" type="video/mp4" />
            Seu navegador não suporta a tag de vídeo.
        </video>
        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-10 p-4">
             <div className="flex flex-col items-center space-y-4 text-center">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline text-white">
                  Encontre o Imóvel dos Seus Sonhos
                </h1>
                <p className="mx-auto max-w-[700px] text-gray-200 md:text-xl">
                  A Bataglin Imóveis ajuda você a encontrar o lugar perfeito para chamar de lar.
                </p>
            </div>
            <div className="mx-auto mt-8 w-full max-w-4xl">
                <SearchForm />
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

      <section className="w-full py-12 md:py-24 bg-card text-card-foreground">
        <div className="container">
          <div className="flex flex-col items-center space-y-4 text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">
              Nossos Serviços De Registro E Regularização Imobiliária
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <div key={index} className="flex flex-col items-start text-left p-6 bg-background rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                <div className="bg-primary/10 p-3 rounded-full mb-4">
                  <service.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold font-headline mb-2">{service.title}</h3>
                <p className="text-muted-foreground">{service.description}</p>
              </div>
            ))}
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
