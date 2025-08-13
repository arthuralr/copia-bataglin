'use client';

import { useState, useEffect, useMemo } from 'react';
import { getDatabase, ref, onValue, query, orderByChild, limitToLast } from "firebase/database";
import { app } from '@/lib/firebase';
import type { Property } from '@/types';
import { PropertyCard } from '@/components/image-card';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { PropertyFilters, type Filters } from './property-filters';
import { useSearchParams } from 'next/navigation';


interface PublicGalleryProps {
    showFilters?: boolean;
    initialLimit?: number;
}

export function PublicGallery({ showFilters = false, initialLimit }: PublicGalleryProps) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();

  // Get initial values from props instead of hook
  const initialSearchTerm = searchParams.get('q') || '';
  const initialTransactionType = searchParams.get('transaction') || 'todos';

  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [filters, setFilters] = useState<Filters>({
    propertyType: 'todos',
    city: 'todas',
    bedrooms: 'todos',
    parkingSpaces: 'todos',
    minPrice: '',
    maxPrice: '',
    transactionType: initialTransactionType,
  });

  useEffect(() => {
    const db = getDatabase(app);
    const propertiesRef = ref(db, 'properties');
    const propertiesQuery = initialLimit 
        ? query(propertiesRef, orderByChild('createdAt'), limitToLast(initialLimit))
        : query(propertiesRef, orderByChild('createdAt'));
        
    const unsubscribe = onValue(propertiesQuery, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const propertyList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).sort((a,b) => b.createdAt - a.createdAt);
        setProperties(propertyList);
      } else {
        setProperties([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [initialLimit]);

  const filteredProperties = useMemo(() => {
    return properties
    .filter(prop => prop.status !== 'arquivado') // Exclude archived properties
    .filter(prop => {
        const searchTermMatch = 
            (prop.referenceCode?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (prop.propertyType?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (prop.neighborhood?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (prop.city?.toLowerCase() || '').includes(searchTerm.toLowerCase());

        const typeMatch = filters.propertyType === 'todos' || (prop.propertyType && prop.propertyType.toLowerCase() === filters.propertyType.toLowerCase());
        const cityMatch = filters.city === 'todas' || prop.city === filters.city;
        const transactionMatch = filters.transactionType === 'todos' || prop.transactionType === filters.transactionType;
        
        const bedroomsMatch = filters.bedrooms === 'todos' || (
            filters.bedrooms === '4+' ? prop.bedrooms >= 4 : prop.bedrooms === parseInt(filters.bedrooms)
        );
        
        const parkingMatch = filters.parkingSpaces === 'todos' || (
            filters.parkingSpaces === '3+' ? (prop.parkingSpaces ?? 0) >= 3 : (prop.parkingSpaces ?? 0) === parseInt(filters.parkingSpaces)
        );

        const minPrice = parseFloat(filters.minPrice);
        const maxPrice = parseFloat(filters.maxPrice);

        const minPriceMatch = isNaN(minPrice) || prop.price >= minPrice;
        const maxPriceMatch = isNaN(maxPrice) || prop.price <= maxPrice;

        return searchTermMatch && typeMatch && cityMatch && bedroomsMatch && parkingMatch && minPriceMatch && maxPriceMatch && transactionMatch;
    });
  }, [properties, searchTerm, filters]);

  const uniqueCities = useMemo(() => {
    const cities = new Set(properties.map(p => p.city).filter(Boolean));
    return Array.from(cities);
  }, [properties]);

  const uniquePropertyTypes = useMemo(() => {
    const types = new Set(properties.map(p => p.propertyType).filter(Boolean));
    return Array.from(types);
  }, [properties]);


  return (
    <div className="space-y-8 mt-2">
       {showFilters && (
         <>
            <div className="relative w-full max-w-xl mx-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                    placeholder="Buscar por tipo, bairro ou cidade..."
                    className="pl-10 text-lg py-6"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            
            <PropertyFilters
                filters={filters}
                onFilterChange={setFilters}
                cities={uniqueCities}
                propertyTypes={uniquePropertyTypes}
            />
        </>
       )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(initialLimit || 8)].map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      ) : filteredProperties.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProperties.map(prop => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20 p-12 text-center h-80 mt-12">
            <h3 className="mt-4 text-lg font-semibold text-muted-foreground">Nenhum imóvel encontrado</h3>
            <p className="mt-1 text-sm text-muted-foreground">Tente ajustar seus termos de busca ou filtros.</p>
        </div>
      )}
    </div>
  );
}
