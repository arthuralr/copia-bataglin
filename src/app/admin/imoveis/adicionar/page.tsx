'use client';

import { PropertyUploader } from '@/components/image-uploader';

export default function AddPropertyPage() {
  return (
    <div className="w-full">
      <div className="flex items-center mb-6">
          <h1 className="text-lg font-semibold md:text-2xl">Adicionar Novo Imóvel</h1>
      </div>
      <PropertyUploader />
    </div>
  );
}
