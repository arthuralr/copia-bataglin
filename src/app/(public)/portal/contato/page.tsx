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
                                <span>Av. Gen. Flores da Cunha, 4290 - Vila Bom Principio,, Cachoeirinha - RS</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <Phone className="h-6 w-6 text-primary"/>
                                <span>(51) 98563-2393</span>
                            </div>
                             <div className="flex items-center gap-4">
                                <Mail className="h-6 w-6 text-primary"/>
                                <span>pb.assessoriaimobiliaria@gmail.com</span>
                            </div>
                        </div>
                         <div className="w-full h-80 rounded-lg overflow-hidden">
                             <iframe 
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3458.118941793732!2d-51.09139032488819!3d-29.9184102280287!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9519735d4511d131%3A0x63a3c37367c4a935!2sAv.%20Gen.%20Flores%20da%20Cunha%2C%204290%20-%20Vila%20Bom%20Principio%2C%20Cachoeirinha%20-%20RS%2C%2094950-001!5e0!3m2!1spt-BR!2sbr!4v1721334658097!5m2!1spt-BR!2sbr" 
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
