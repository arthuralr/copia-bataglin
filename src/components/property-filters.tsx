'use client';

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BedDouble, Car, DollarSign, Home, Repeat } from "lucide-react";

export interface Filters {
    propertyType: string;
    city: string;
    bedrooms: string;
    parkingSpaces: string;
    minPrice: string;
    maxPrice: string;
    transactionType: string;
}

interface PropertyFiltersProps {
    filters: Filters;
    onFilterChange: (newFilters: Filters) => void;
    cities: string[];
    propertyTypes: string[];
}

export function PropertyFilters({ filters, onFilterChange, cities, propertyTypes }: PropertyFiltersProps) {

    const handleFilterChange = (filterName: keyof Filters, value: string) => {
        onFilterChange({
            ...filters,
            [filterName]: value
        });
    };

    const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        onFilterChange({
            ...filters,
            [name]: value
        });
    }

    return (
        <Card>
            <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {/* Filtro por Transação */}
                    <div className="space-y-2">
                        <Label htmlFor="transactionType" className="flex items-center gap-2"><Repeat className="h-4 w-4" />Tipo de Negócio</Label>
                        <Select value={filters.transactionType} onValueChange={(value) => handleFilterChange('transactionType', value)}>
                            <SelectTrigger id="transactionType">
                                <SelectValue placeholder="Selecione..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="todos">Todos</SelectItem>
                                <SelectItem value="venda">Venda</SelectItem>
                                <SelectItem value="aluguel">Aluguel</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Filtro por Tipo */}
                    <div className="space-y-2">
                        <Label htmlFor="propertyType" className="flex items-center gap-2"><Home className="h-4 w-4" />Tipo de Imóvel</Label>
                        <Select value={filters.propertyType} onValueChange={(value) => handleFilterChange('propertyType', value)}>
                            <SelectTrigger id="propertyType">
                                <SelectValue placeholder="Selecione..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="todos">Todos</SelectItem>
                                {propertyTypes.map(type => (
                                     <SelectItem key={type} value={type.toLowerCase()}>{type.charAt(0).toUpperCase() + type.slice(1)}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Filtro por Cidade */}
                    <div className="space-y-2">
                         <Label htmlFor="city">Cidade</Label>
                         <Select value={filters.city} onValueChange={(value) => handleFilterChange('city', value)}>
                            <SelectTrigger id="city">
                                <SelectValue placeholder="Selecione..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="todas">Todas</SelectItem>
                                {cities.map(city => (
                                     <SelectItem key={city} value={city}>{city}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    
                    {/* Filtro por Dormitórios */}
                    <div className="space-y-2">
                        <Label htmlFor="bedrooms" className="flex items-center gap-2"><BedDouble className="h-4 w-4" />Dormitórios</Label>
                         <Select value={filters.bedrooms} onValueChange={(value) => handleFilterChange('bedrooms', value)}>
                            <SelectTrigger id="bedrooms">
                                <SelectValue placeholder="Selecione..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="todos">Todos</SelectItem>
                                <SelectItem value="1">1</SelectItem>
                                <SelectItem value="2">2</SelectItem>
                                <SelectItem value="3">3</SelectItem>
                                <SelectItem value="4+">4+</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Filtro por Vagas */}
                    <div className="space-y-2">
                        <Label htmlFor="parking" className="flex items-center gap-2"><Car className="h-4 w-4" />Vagas</Label>
                        <Select value={filters.parkingSpaces} onValueChange={(value) => handleFilterChange('parkingSpaces', value)}>
                            <SelectTrigger id="parking">
                                <SelectValue placeholder="Selecione..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="todos">Todas</SelectItem>
                                <SelectItem value="1">1</SelectItem>
                                <SelectItem value="2">2</SelectItem>
                                <SelectItem value="3+">3+</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mt-6">
                    <div className="space-y-2">
                        <Label htmlFor="minPrice" className="flex items-center gap-2"><DollarSign className="h-4 w-4"/>Preço Mínimo</Label>
                        <Input 
                            type="number"
                            id="minPrice"
                            name="minPrice"
                            placeholder="R$ 0"
                            value={filters.minPrice}
                            onChange={handlePriceChange}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="maxPrice" className="flex items-center gap-2"><DollarSign className="h-4 w-4"/>Preço Máximo</Label>
                        <Input 
                            type="number"
                            id="maxPrice"
                            name="maxPrice"
                            placeholder="R$ 1.000.000+"
                            value={filters.maxPrice}
                            onChange={handlePriceChange}
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
