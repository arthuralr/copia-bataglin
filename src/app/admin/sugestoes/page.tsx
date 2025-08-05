'use client';

import { useState, useEffect, useMemo } from 'react';
import type { Client, Property } from '@/types';
import { getDatabase, ref, onValue } from 'firebase/database';
import { app } from '@/lib/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Lightbulb, AlertTriangle, BedDouble, Ruler, DollarSign, Home } from 'lucide-react';
import { SuggestionCard } from '@/components/suggestion-card';

export default function SuggestionsPage() {
    const [clients, setClients] = useState<Client[]>([]);
    const [properties, setProperties] = useState<Property[]>([]);
    const [selectedClientId, setSelectedClientId] = useState<string>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const db = getDatabase(app);
        const clientsRef = ref(db, 'clients');
        const propertiesRef = ref(db, 'properties');

        const unsubscribeClients = onValue(clientsRef, (snapshot) => {
            const data = snapshot.val();
            const clientList: Client[] = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
            setClients(clientList.filter(c => !c.lead));
            setLoading(prev => ({ ...prev, clients: false }));
        });

        const unsubscribeProperties = onValue(propertiesRef, (snapshot) => {
            const data = snapshot.val();
            const propertyList: Property[] = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
            setProperties(propertyList);
            setLoading(prev => ({ ...prev, properties: false }));
        });
        
        Promise.all([
            new Promise(res => onValue(clientsRef, res, { onlyOnce: true })),
            new Promise(res => onValue(propertiesRef, res, { onlyOnce: true }))
        ]).then(() => setLoading(false));

        return () => {
            unsubscribeClients();
            unsubscribeProperties();
        };
    }, []);

    const selectedClient = useMemo(() => {
        return clients.find(c => c.id === selectedClientId);
    }, [clients, selectedClientId]);

    const suggestedProperties = useMemo(() => {
        if (!selectedClient) return [];
        
        const { interestType, interestBedrooms, interestArea, interestMinPrice, interestMaxPrice } = selectedClient;

        if (!interestType && !interestBedrooms && !interestArea && !interestMinPrice && !interestMaxPrice) {
            return []; // No preferences, no suggestions
        }

        return properties
            .map(prop => {
                let score = 0;
                let matches: string[] = [];

                // Type match
                if (interestType && prop.propertyType.toLowerCase() === interestType.toLowerCase()) {
                    score += 3;
                    matches.push(`Tipo: ${prop.propertyType}`);
                }
                
                // Bedrooms match
                if (interestBedrooms && prop.bedrooms >= interestBedrooms) {
                    score += 2;
                    matches.push(`Dorms: ${prop.bedrooms}`);
                }
                
                // Area match (within 20% range)
                if (interestArea && prop.usefulArea && prop.usefulArea >= interestArea * 0.8 && prop.usefulArea <= interestArea * 1.2) {
                    score += 1;
                    matches.push(`Área: ${prop.usefulArea}m²`);
                }

                // Price match
                const minPriceMatch = !interestMinPrice || prop.price >= interestMinPrice;
                const maxPriceMatch = !interestMaxPrice || prop.price <= interestMaxPrice;
                if(minPriceMatch && maxPriceMatch) {
                    score += 3;
                    if(interestMinPrice || interestMaxPrice) matches.push('Preço compatível');
                } else {
                    return null; // Price is a hard filter
                }

                return score > 0 ? { ...prop, score, matches } : null;
            })
            .filter(Boolean)
            .sort((a, b) => b!.score - a!.score) as (Property & { matches: string[] })[];

    }, [properties, selectedClient]);
    
    const formatCurrency = (value?: number) => {
        if (!value) return '-';
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    return (
        <div className="space-y-6">
             <div className="flex items-center">
                <h1 className="text-lg font-semibold md:text-2xl">Sugestões para Clientes</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Selecione um Cliente</CardTitle>
                    <CardDescription>Escolha um cliente da sua carteira para ver sugestões de imóveis com base nas preferências cadastradas.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <Skeleton className="h-10 w-full" />
                    ) : (
                         <Select onValueChange={setSelectedClientId} value={selectedClientId}>
                            <SelectTrigger className="max-w-md">
                                <SelectValue placeholder="Selecione um cliente..." />
                            </SelectTrigger>
                            <SelectContent>
                                {clients.map(client => (
                                    <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                </CardContent>
            </Card>

            {selectedClient && (
                <Card className="bg-muted/40">
                    <CardHeader>
                        <CardTitle>Preferências de {selectedClient.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center gap-2"><Home className="h-4 w-4 text-primary"/> <span>{selectedClient.interestType || 'Não especificado'}</span></div>
                        <div className="flex items-center gap-2"><BedDouble className="h-4 w-4 text-primary"/> <span>{selectedClient.interestBedrooms ? `${selectedClient.interestBedrooms}+ dorms` : 'Não especificado'}</span></div>
                        <div className="flex items-center gap-2"><Ruler className="h-4 w-4 text-primary"/> <span>{selectedClient.interestArea ? `~${selectedClient.interestArea}m²` : 'Não especificado'}</span></div>
                        <div className="flex items-center gap-2"><DollarSign className="h-4 w-4 text-primary"/> <span>{formatCurrency(selectedClient.interestMinPrice)} - {formatCurrency(selectedClient.interestMaxPrice)}</span></div>
                    </CardContent>
                </Card>
            )}

            {selectedClientId && selectedClient && (
                <div>
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Lightbulb className="h-5 w-5 text-yellow-500" /> Imóveis Sugeridos</h2>
                    {suggestedProperties.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                           {suggestedProperties.map(prop => (
                                <SuggestionCard key={prop.id} property={prop} matches={prop.matches} client={selectedClient}/>
                           ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20 p-12 text-center h-60 mt-6">
                            <AlertTriangle className="h-10 w-10 text-muted-foreground mb-4"/>
                            <h3 className="text-lg font-semibold text-muted-foreground">Nenhuma sugestão encontrada</h3>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Nenhum imóvel corresponde às preferências deste cliente. Tente ajustar as preferências no perfil do cliente.
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
