'use client';

import { Button } from './ui/button';
import { FaWhatsapp } from 'react-icons/fa';
import Link from 'next/link';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

export function WhatsAppButton() {
  const whatsappLink = 'https://wa.me/5551985632393';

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
