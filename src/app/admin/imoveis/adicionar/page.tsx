'use client';

import { PropertyUploader } from '@/components/image-uploader';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function AddPropertyPage() {
  return (
    <div className="container mx-auto py-10">
      <Button asChild variant="outline" className="mb-8">
        <Link href="/admin/imoveis">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para Imóveis
        </Link>
      </Button>
      <PropertyUploader />
    </div>
  );
}
