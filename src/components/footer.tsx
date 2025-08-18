'use client';
import Link from "next/link";
import { Facebook, Instagram, Linkedin, Phone, MapPin, Home } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useEffect, useState } from "react";
import { getDatabase, ref, onValue } from "firebase/database";
import { app } from "@/lib/firebase";
import { Skeleton } from "./ui/skeleton";


interface SiteContacts {
    instagram?: string;
    whatsapp?: string;
    facebook?: string;
    linkedin?: string;
}

export function Footer() {
    const currentYear = new Date().getFullYear();
    const gmapsUrl = "https://www.google.com/maps/search/?api=1&query=Av.+Gen.+Flores+da+Cunha,+4290+-+Vila+Bom+Principio,+Cachoeirinha+-+RS,+94950-001";
    
    const [contacts, setContacts] = useState<SiteContacts>({
        instagram: 'https://www.instagram.com/paulo.bataglin_assessoria/', 
        whatsapp: 'https://wa.me/5551985632393', 
        facebook: 'https://www.facebook.com/paulobataglinconsultoriamobiliaria', 
        linkedin: 'https://www.linkedin.com/in/paulo-bataglin-8a1928152/?originalSubdomain=br' 
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const db = getDatabase(app);
        const contactsRef = ref(db, 'siteSettings/contacts');
        const unsubscribe = onValue(contactsRef, (snapshot) => {
            if (snapshot.exists()) {
                setContacts(prev => ({ ...prev, ...snapshot.val() }));
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);


    return (
        <footer className="bg-background text-foreground border-t">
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
                         <p className="text-muted-foreground text-sm">
                            Conectando pessoas e lares desde 2005.
                        </p>
                        <div className="flex space-x-4">
                            {loading ? (
                                <div className="flex gap-4">
                                    <Skeleton className="h-6 w-6 rounded-full bg-gray-700" />
                                    <Skeleton className="h-6 w-6 rounded-full bg-gray-700" />
                                    <Skeleton className="h-6 w-6 rounded-full bg-gray-700" />
                                    <Skeleton className="h-6 w-6 rounded-full bg-gray-700" />
                                </div>
                            ) : (
                                <>
                                    {contacts?.facebook && <Link href={contacts.facebook} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Facebook /></Link>}
                                    {contacts?.instagram && <Link href={contacts.instagram} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Instagram /></Link>}
                                    {contacts?.linkedin && <Link href={contacts.linkedin} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Linkedin /></Link>}
                                    {contacts?.whatsapp && <Link href={contacts.whatsapp} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><FaWhatsapp /></Link>}
                                </>
                            )}
                        </div>
                        <p className="font-semibold text-foreground pt-2">CRECI 27277 J</p>
                    </div>

                    {/* Coluna 2: Navegação */}
                    <div className="space-y-4">
                        <h3 className="font-display text-lg font-bold">Navegação</h3>
                        <ul className="space-y-2">
                            <li><Link href="/portal" className="text-muted-foreground hover:text-primary">Início</Link></li>
                            <li><Link href="/portal/imoveis" className="text-muted-foreground hover:text-primary">Imóveis</Link></li>
                            <li><Link href="/portal/vender" className="text-muted-foreground hover:text-primary">Anuncie seu Imóvel</Link></li>
                            <li><Link href="/portal/sobre" className="text-muted-foreground hover:text-primary">Sobre Nós</Link></li>
                            <li><Link href="/portal/contato" className="text-muted-foreground hover:text-primary">Contato</Link></li>
                        </ul>
                    </div>

                    {/* Coluna 3: Contato */}
                    <div className="space-y-4">
                        <h3 className="font-display text-lg font-bold">Entre em Contato</h3>
                        <ul className="space-y-2">
                            <li className="flex items-start gap-2">
                                <MapPin className="h-5 w-5 mt-1 text-primary flex-shrink-0"/>
                                <a href={gmapsUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
                                    Av. Gen. Flores da Cunha, 4290 - Vila Bom Principio, Cachoeirinha - RS, 94950-001
                                </a>
                            </li>
                             <li className="flex items-center gap-2">
                                <Phone className="h-5 w-5 text-primary"/>
                                <a href="tel:51985632393" className="text-muted-foreground hover:text-primary">(51) 98563-2393</a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
             <div className="border-t border-border mt-8 py-6">
                <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-center">
                    <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} Bataglin Imóveis. Todos os direitos reservados.</p>
                    <p className="text-sm text-muted-foreground">
                        Desenvolvido por <a href="#" className="text-foreground hover:text-primary underline">imovel-ia</a>
                    </p>
                </div>
            </div>
        </footer>
    )
}