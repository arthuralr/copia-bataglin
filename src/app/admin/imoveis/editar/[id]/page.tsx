'use client';

import { PropertyEditor } from '@/components/property-editor';

export default function EditPropertyPage() {
  return (
    <div className="w-full">
      <div className="flex items-center mb-6">
          <h1 className="text-lg font-semibold md:text-2xl">Editar Imóvel</h1>
      </div>
      <PropertyEditor />
    </div>
  );
}
