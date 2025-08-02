'use client';

import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BedDouble, Car, Home } from "lucide-react";

export interface Filters {
    propertyType: string;
    city: string;
    bedrooms: string;
    parkingSpaces: string;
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

    return (
        <Card>
            <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                    {/* Filtro por Tipo */}
                    <div className="space-y-2">
                        <Label htmlFor="propertyType" className="flex items-center gap-2"><Home className="h-4 w-4" />Tipo de Imóvel</Label>
                        <Select value={filters.propertyType} onValueChange={(value) => handleFilterChange('propertyType', value)}>
                            <SelectTrigger id="propertyType">
                                <SelectValue placeholder="Selecione..." />
                            </SelectTrigger>
                            <SelectContent>
                                {propertyTypes.map(type => (
                                     <SelectItem key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</SelectItem>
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
                                {cities.map(city => (
                                     <SelectItem key={city} value={city}>{city.charAt(0).toUpperCase() + city.slice(1)}</SelectItem>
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
            </CardContent>
        </Card>
    )
}
