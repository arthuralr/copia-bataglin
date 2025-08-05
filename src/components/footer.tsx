import Link from "next/link";
import { Facebook, Instagram, Linkedin, Phone, MapPin, Home } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

export function Footer() {
    const currentYear = new Date().getFullYear();
    const gmapsUrl = "https://www.google.com/maps/search/?api=1&query=Av.+Gen.+Flores+da+Cunha,+4290+-+Vila+Bom+Principio,+Cachoeirinha+-+RS,+94950-001";

    return (
        <footer className="bg-background-dark text-white">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {/* Coluna 1: Identidade */}
                    <div className="space-y-4">
                        <Link href="/portal" className="flex gap-2 items-center">
                            <Home className="h-8 w-8 text-primary" />
                            <h2 className="font-display text-2xl font-bold tracking-tight text-primary">
                            bataglin imoveis
                            </h2>
                        </Link>
                         <p className="text-text-muted text-sm">
                            Conectando pessoas e lares desde 2005.
                        </p>
                        <div className="flex space-x-4">
                            <Link href="https://www.facebook.com/paulobataglinconsultoriamobiliaria" target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-primary"><Facebook /></Link>
                            <Link href="https://www.instagram.com/paulo.bataglin_assessoria/" target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-primary"><Instagram /></Link>
                             <Link href="https://www.linkedin.com/in/paulo-bataglin-8a1928152/?originalSubdomain=br" target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-primary"><Linkedin /></Link>
                            <Link href="https://wa.me/5551985632393" target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-primary"><FaWhatsapp /></Link>
                        </div>
                        <p className="font-semibold text-white pt-2">CRECI 27277 J</p>
                    </div>

                    {/* Coluna 2: Navegação */}
                    <div className="space-y-4">
                        <h3 className="font-display text-lg font-bold">Navegação</h3>
                        <ul className="space-y-2">
                            <li><Link href="/portal" className="text-text-muted hover:text-primary">Início</Link></li>
                            <li><Link href="/portal/imoveis" className="text-text-muted hover:text-primary">Imóveis</Link></li>
                            <li><Link href="/portal/vender" className="text-text-muted hover:text-primary">Anuncie seu Imóvel</Link></li>
                            <li><Link href="/portal/sobre" className="text-text-muted hover:text-primary">Sobre Nós</Link></li>
                            <li><Link href="/portal/contato" className="text-text-muted hover:text-primary">Contato</Link></li>
                        </ul>
                    </div>

                    {/* Coluna 3: Contato */}
                    <div className="space-y-4">
                        <h3 className="font-display text-lg font-bold">Entre em Contato</h3>
                        <ul className="space-y-2">
                            <li className="flex items-start gap-2">
                                <MapPin className="h-5 w-5 mt-1 text-primary flex-shrink-0"/>
                                <a href={gmapsUrl} target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-primary">
                                    Av. Gen. Flores da Cunha, 4290 - Vila Bom Principio, Cachoeirinha - RS, 94950-001
                                </a>
                            </li>
                             <li className="flex items-center gap-2">
                                <Phone className="h-5 w-5 text-primary"/>
                                <a href="tel:51985632393" className="text-text-muted hover:text-primary">(51) 98563-2393</a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
             <div className="border-t border-border-light/20 mt-8 py-6">
                <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-center">
                    <p className="text-sm text-text-muted">&copy; {currentYear} Bataglin Imóveis. Todos os direitos reservados.</p>
                    <p className="text-sm text-text-muted">
                        Desenvolvido por <a href="#" className="text-white hover:text-primary underline">imovel-ia</a>
                    </p>
                </div>
            </div>
        </footer>
    )
}
