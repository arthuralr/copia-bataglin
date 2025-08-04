'use client';
import { ClientForm } from '@/components/client-form';

export default function EditClientPage() {
    return (
        <div className="w-full">
            <div className="flex items-center mb-6">
                <h1 className="text-lg font-semibold md:text-2xl">Editar Cliente</h1>
            </div>
            <ClientForm />
        </div>
    )
}
