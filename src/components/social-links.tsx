'use client';

import { Instagram, Facebook, Linkedin } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Button } from "./ui/button";
import Link from "next/link";

export function SocialLinks() {
    const contacts = {
        instagram: 'https://www.instagram.com/paulo.bataglin_assessoria/',
        whatsapp: 'https://wa.me/5551985632393',
        facebook: 'https://www.facebook.com/paulobataglinconsultoriamobiliaria',
        linkedin: 'https://www.linkedin.com/in/paulo-bataglin-8a1928152/?originalSubdomain=br'
    };

    return (
        <div className="flex items-center gap-1">
            {contacts.whatsapp && (
                <Button asChild variant="ghost" size="icon">
                    <Link href={contacts.whatsapp} target="_blank" rel="noopener noreferrer">
                        <FaWhatsapp className="h-5 w-5" />
                        <span className="sr-only">WhatsApp</span>
                    </Link>
                </Button>
            )}
            {contacts.instagram && (
                 <Button asChild variant="ghost" size="icon">
                    <Link href={contacts.instagram} target="_blank" rel="noopener noreferrer">
                        <Instagram className="h-5 w-5" />
                        <span className="sr-only">Instagram</span>
                    </Link>
                </Button>
            )}
            {contacts.facebook && (
                 <Button asChild variant="ghost" size="icon">
                    <Link href={contacts.facebook} target="_blank" rel="noopener noreferrer">
                        <Facebook className="h-5 w-5" />
                         <span className="sr-only">Facebook</span>
                    </Link>
                </Button>
            )}
             {contacts.linkedin && (
                 <Button asChild variant="ghost" size="icon">
                    <Link href={contacts.linkedin} target="_blank" rel="noopener noreferrer">
                        <Linkedin className="h-5 w-5" />
                         <span className="sr-only">LinkedIn</span>
                    </Link>
                </Button>
            )}
        </div>
    );
}
