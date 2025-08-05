'use client';

import { useEffect, useState } from "react";
import { getDatabase, ref, onValue } from "firebase/database";
import { app } from "@/lib/firebase";
import { Instagram, Facebook, Linkedin } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Button } from "./ui/button";
import Link from "next/link";
import { Skeleton } from "./ui/skeleton";

interface SiteContacts {
    instagram?: string;
    whatsapp?: string;
    facebook?: string;
    linkedin?: string;
}

export function SocialLinks() {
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
                setContacts(prev => ({...prev, ...snapshot.val()}));
            } else {
                setContacts({});
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center gap-2">
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-8 w-8 rounded-full" />
            </div>
        )
    }

    if (!contacts || Object.values(contacts).every(v => !v)) {
        return null; // Don't render if no contacts are set
    }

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
