import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Building, Award, Users } from "lucide-react";
import Image from "next/image";

export default function AboutUsPage() {
    return (
        <>
            <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
                <div className="container px-4 md:px-6">
                    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 items-center">
                        <div className="space-y-4">
                             <div className="inline-block rounded-lg bg-primary/10 px-3 py-1 text-sm text-primary font-medium">Sobre Nós</div>
                            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-display">
                                Paixão em Conectar Pessoas e Lares
                            </h1>
                            <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                                Desde 2005, a Bataglin Imóveis tem se dedicado a realizar sonhos, oferecendo um serviço imobiliário que combina experiência de mercado, inovação e um atendimento verdadeiramente humano.
                            </p>
                        </div>
                        <div className="w-full">
                           <Image 
                             src="https://bataglinimoveis.com.br/bataglin.jpeg"
                             alt="Escritório da Bataglin Imóveis"
                             width={600}
                             height={400}
                             className="rounded-xl object-cover"
                             data-ai-hint="office building"
                           />
                        </div>
                    </div>
                </div>
            </section>
            
            <section className="w-full py-12 md:py-24">
                <div className="container px-4 md:px-6">
                    <div className="grid gap-10 row-gap-8 lg:grid-cols-3">
                        <div className="text-center">
                            <Building className="mx-auto h-12 w-12 text-primary mb-4"/>
                            <h3 className="text-2xl font-bold font-display">Nossa Missão</h3>
                            <p className="text-muted-foreground mt-2">
                                Facilitar transações imobiliárias de forma transparente e segura, superando as expectativas dos nossos clientes através de um serviço de excelência.
                            </p>
                        </div>
                         <div className="text-center">
                            <Award className="mx-auto h-12 w-12 text-primary mb-4"/>
                            <h3 className="text-2xl font-bold font-display">Nossa Visão</h3>
                            <p className="text-muted-foreground mt-2">
                                Ser a imobiliária referência na região, reconhecida pela confiança, inovação e pela capacidade de criar relacionamentos duradouros.
                            </p>
                        </div>
                         <div className="text-center">
                            <Users className="mx-auto h-12 w-12 text-primary mb-4"/>
                            <h3 className="text-2xl font-bold font-display">Nossos Valores</h3>
                            <p className="text-muted-foreground mt-2">
                                Ética, Transparência, Comprometimento, Inovação e Foco no Cliente são os pilares que sustentam todas as nossas ações.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}
