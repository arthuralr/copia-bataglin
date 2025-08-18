import { LeadForm } from "@/components/lead-form";

export default function SellPage() {

    return (
        <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
            <div className="container px-4 md:px-6">
                <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 items-center">
                    <div className="space-y-4">
                        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-display">
                            Anuncie Seu Imóvel Conosco
                        </h1>
                        <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                            Venda ou alugue seu imóvel com rapidez e segurança. Contamos com uma equipe de especialistas e as melhores ferramentas de divulgação para garantir o melhor negócio para você.
                        </p>
                        <ul className="grid gap-2 text-muted-foreground">
                            <li>✓ Avaliação gratuita e precisa do seu imóvel.</li>
                            <li>✓ Fotografia profissional para destacar sua propriedade.</li>
                            <li>✓ Ampla divulgação em portais e redes sociais.</li>
                            <li>✓ Assessoria jurídica completa em todas as etapas.</li>
                        </ul>
                    </div>
                    <div className="w-full max-w-md">
                       <LeadForm 
                          formTitle="Quero Anunciar Meu Imóvel"
                          formDescription="Preencha o formulário e nossa equipe entrará em contato para uma avaliação."
                          interestType="Anunciar Imóvel"
                          source="Página de Anúncio"
                       />
                    </div>
                </div>
            </div>
        </section>
    )
}
