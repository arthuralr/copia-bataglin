'use client';
import { PublicGallery } from '@/components/public-gallery';
import { SearchForm } from '@/components/search-form';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { ArrowRight, FileCheck, Handshake, Home, FilePenLine, FileText, Scale, Gavel, FileSearch, LandPlot, Building, Briefcase, Award, MapPin } from 'lucide-react';
import Link from 'next/link';
import { useState, Suspense } from 'react';
import { ServiceLeadForm } from '@/components/service-lead-form';
import { GallerySkeleton } from '@/components/gallery-skeleton';

export default function PortalHomePage() {
    
    const services = [
    {
      icon: FileCheck,
      title: 'Regularização de Imóveis',
      description: 'Legalizamos imóveis com obras concluídas, garantindo a conformidade do seu patrimônio perante os órgãos competentes.',
    },
     {
      icon: FilePenLine,
      title: 'Retificação de Matrículas',
      description: 'Corrigimos informações incorretas no registro oficial, garantindo a precisão e a validade da documentação do seu imóvel.',
    },
    {
      icon: Building,
      title: 'Averbação de Construção',
      description: 'Realizamos a averbação de construções, atualizando a matrícula do imóvel para refletir a nova realidade edificada.',
    },
    {
      icon: Handshake,
      title: 'Contrato de Compra e Venda',
      description: 'Elaboramos contratos seguros e personalizados, assegurando os direitos e deveres de todas as partes na negociação.',
    },
    {
      icon: FileText,
      title: 'Usucapião Extrajudicial',
      description: 'Viabilizamos o reconhecimento legal da posse, garantindo a titularidade formal do imóvel diretamente no cartório.',
    },
    {
      icon: Briefcase,
      title: 'Inventário Extrajudicial',
      description: 'Conduzimos inventários de forma ágil e eficiente em cartório, facilitando a partilha de bens imóveis entre herdeiros.',
    },
    {
        icon: FileSearch,
        title: 'Pesquisa de Viabilidade',
        description: 'Realizamos uma análise completa da documentação e situação legal do imóvel, garantindo uma compra segura e sem surpresas.'
    },
    {
        icon: Award,
        title: 'Avaliação Imobiliária',
        description: 'Fornecemos laudos de avaliação precisos e técnicos para determinar o valor de mercado justo do seu imóvel.'
    },
    {
        icon: Gavel,
        title: 'Assessoria em Leilões',
        description: 'Oferecemos suporte completo para a aquisição de imóveis em leilões, desde a análise do edital até a arrematação.'
    },
    {
        icon: LandPlot,
        title: 'Compra e Venda',
        description: 'Intermediamos negociações de compra e venda com segurança e transparência, do início ao fim do processo.'
    },
     {
      icon: Scale,
      title: 'Escrituração e Registro',
      description: 'Cuidamos de todo o processo de escrituração e registro da sua propriedade, garantindo a transferência legal e segura.'
    },
    {
      icon: Home,
      title: 'Atualização de Matrículas',
      description: 'Mantemos a documentação do seu imóvel sempre em dia, providenciando as certidões e atualizações necessárias.',
    },
  ];
  
  const [selectedService, setSelectedService] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleServiceClick = (serviceTitle: string) => {
    setSelectedService(serviceTitle);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedService('');
  };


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
            <source src="https://gtiweb.site/videobataglinsite.mp4" type="video/mp4" />
            Seu navegador não suporta a tag de vídeo.
        </video>
        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-10 p-4">
             <div className="flex flex-col items-center space-y-4 text-center">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-display text-white">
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
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-display">
                    Imóveis em Destaque
                </h2>
                <p className="max-w-[700px] text-muted-foreground md:text-xl">
                    Confira as últimas novidades em nosso portfólio.
                </p>
            </div>
            <Suspense fallback={<GallerySkeleton />}>
                <PublicGallery showFilters={false} initialLimit={6} />
            </Suspense>
             <div className="text-center mt-12">
                <Button asChild variant="outline" size="lg">
                    <Link href="/portal/imoveis">
                        Ver Todos os Imóveis <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
            </div>
         </div>
      </section>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <section id="servicos" className="w-full py-12 md:py-24 bg-card text-card-foreground">
            <div className="container">
            <div className="flex flex-col items-center space-y-4 text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-display">
                Nossos Serviços De Assessoria e Regularização Imobiliária
                </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {services.map((service, index) => (
                    <DialogTrigger asChild key={index}>
                        <div 
                            onClick={() => handleServiceClick(service.title)}
                            className="flex flex-col items-start text-left p-6 bg-background rounded-lg hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer border"
                        >
                            <div className="bg-primary/10 p-3 rounded-full mb-4">
                            <service.icon className="h-8 w-8 text-primary" />
                            </div>
                            <h3 className="text-xl font-bold font-display mb-2">{service.title}</h3>
                            <p className="text-muted-foreground">{service.description}</p>
                        </div>
                    </DialogTrigger>
                ))}
            </div>
            </div>
        </section>
        <DialogContent>
            <ServiceLeadForm
                services={services.map(s => s.title)}
                selectedService={selectedService}
                onFinished={handleModalClose}
             />
        </DialogContent>
      </Dialog>
      
      <section className="w-full py-12 md:py-24 bg-muted/40">
        <div className="container">
            <div className="grid gap-10 sm:grid-cols-2 items-center">
                <div className="space-y-4">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-display">Quer Vender ou Alugar seu Imóvel?</h2>
                    <p className="text-muted-foreground text-lg">
                        Deixe seu imóvel nas mãos de quem entende do assunto. Oferecemos avaliação gratuita e a melhor visibilidade do mercado para o seu patrimônio.
                    </p>
                    <Button asChild size="lg">
                        <Link href="/portal/vender">Anuncie seu Imóvel</Link>
                    </Button>
                </div>
                 <div className="space-y-4">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-display">Fale com um Especialista</h2>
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

      <section className="w-full">
         <div className="text-center">
             <div className="container py-12 md:py-20">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-display mb-4">
                    Nossa Localização
                </h2>
                <div className="flex items-center justify-center gap-2 text-muted-foreground text-lg mb-8">
                    <MapPin className="h-5 w-5 text-primary"/>
                    <span>Av. Gen. Flores da Cunha, 4290 - Vila Bom Principio, Cachoeirinha - RS, 94950-001</span>
                </div>
            </div>
            <div className="w-full h-96">
                <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3458.118941793732!2d-51.09139032488819!3d-29.9184102280287!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9519735d4511d131%3A0x63a3c37367c4a935!2sAv.%20Gen.%20Flores%20da%20Cunha%2C%204290%20-%20Vila%20Bom%20Principio%2C%20Cachoeirinha%20-%20RS%2C%2094950-001!5e0!3m2!1spt-BR!2sbr!4v1721334658097!5m2!1spt-BR!2sbr"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={false}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
            </div>
        </div>
      </section>
    </>
  );
}
