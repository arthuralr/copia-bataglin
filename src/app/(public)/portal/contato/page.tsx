import { LeadForm } from "@/components/lead-form";
import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {

    return (
        <section className="w-full py-12 md:py-24">
            <div className="container px-4 md:px-6">
                <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                    <div className="space-y-6">
                        <div className="space-y-2">
                             <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl font-display">
                                Entre em Contato
                            </h1>
                            <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed">
                                Estamos aqui para ajudar. Envie-nos uma mensagem ou visite nosso escritório.
                            </p>
                        </div>
                        <div className="space-y-4 text-lg">
                            <div className="flex items-center gap-4">
                                <MapPin className="h-6 w-6 text-primary"/>
                                <span>Av. Gen. Flores da Cunha, 4290 - Vila Bom Principio, Cachoeirinha - RS, 94950-001</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <Phone className="h-6 w-6 text-primary"/>
                                <span>(11) 1234-5678</span>
                            </div>
                             <div className="flex items-center gap-4">
                                <Mail className="h-6 w-6 text-primary"/>
                                <span>contato@bataglinimoveis.com.br</span>
                            </div>
                        </div>
                         <div className="w-full h-80 rounded-lg overflow-hidden">
                             <iframe 
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.14589136214!2d-46.656571584406!3d-23.56309936754384!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce59c8da0aa315%3A0x4a3ec193a50514f0!2sAv.%20Paulista%2C%20S%C3%A3o%20Paulo%20-%20SP!5e0!3m2!1spt-BR!2sbr!4v1672500000000!5m2!1spt-BR!2sbr" 
                                width="100%" 
                                height="100%" 
                                style={{border:0}} 
                                allowFullScreen={false}
                                loading="lazy" 
                                referrerPolicy="no-referrer-when-downgrade">
                            </iframe>
                        </div>
                    </div>
                    <div className="w-full max-w-md">
                        <LeadForm 
                            formTitle="Fale Conosco"
                            formDescription="Tem alguma dúvida ou precisa de ajuda? Preencha o formulário e retornaremos o mais breve possível."
                            source="Página de Contato"
                        />
                    </div>
                </div>
            </div>
        </section>
    )
}
