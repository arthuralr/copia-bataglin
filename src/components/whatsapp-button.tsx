'use client';

import { useEffect, useState } from 'react';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import { Button } from './ui/button';
import { FaWhatsapp } from 'react-icons/fa';
import Link from 'next/link';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Skeleton } from './ui/skeleton';

export function WhatsAppButton() {
  const [whatsappLink, setWhatsappLink] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const db = getDatabase(app);
    const contactsRef = ref(db, 'siteSettings/contacts/whatsapp');
    const unsubscribe = onValue(contactsRef, (snapshot) => {
      if (snapshot.exists()) {
        setWhatsappLink(snapshot.val());
      } else {
        setWhatsappLink('');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <Skeleton className="fixed bottom-6 right-6 h-14 w-14 rounded-full" />;
  }

  if (!whatsappLink) {
    return null; // Don't render if no link is set
  }

  return (
    <TooltipProvider delayDuration={100}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            asChild
            className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-green-500 text-white shadow-lg transition-transform duration-300 hover:bg-green-600 hover:scale-110"
            aria-label="WhatsApp"
          >
            <Link href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <FaWhatsapp className="h-7 w-7" />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent
          side="left"
          className="bg-gray-800 text-white border-none rounded-md px-3 py-1.5"
        >
          <p>Estamos disponíveis!</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
