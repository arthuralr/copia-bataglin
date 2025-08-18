'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

export function SearchForm() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchType, setSearchType] = useState('venda');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (searchQuery) params.set('q', searchQuery);
        if (searchType) params.set('transaction', searchType);
        router.push(`/portal/imoveis?${params.toString()}`);
    }

    return (
        <div className="bg-background/80 backdrop-blur-sm border-white/20 rounded-lg p-4 md:p-6">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="flex-grow">
                <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                        id="search"
                        name="search"
                        className="pl-10 h-12"
                        placeholder="Busque por cidade, bairro ou referência..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>
            <Select value={searchType} onValueChange={setSearchType}>
                    <SelectTrigger className="h-12 w-full sm:w-40">
                        <SelectValue placeholder="Tipo" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="venda">Comprar</SelectItem>
                        <SelectItem value="aluguel">Alugar</SelectItem>
                    </SelectContent>
            </Select>
            <Button type="submit" size="lg" className="h-12">
                <Search className="mr-2 h-5 w-5" />
                Buscar
            </Button>
            </form>
        </div>
    );
}
