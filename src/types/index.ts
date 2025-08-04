export type Property = {
  id: string;
  imageUrls: string[];
  description: string;
  createdAt: number;
  
  // New fields
  referenceCode: string;
  transactionType: 'venda' | 'aluguel';
  propertyType: string;

  // Location
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode?: string;
  latitude?: number;
  longitude?: number;

  // Prices
  price: number; // Sale or Rent price
  iptu?: number;
  condoFee?: number;
  
  // Features
  totalArea?: number;
  usefulArea?: number;
  bedrooms: number;
  bathrooms: number;
  parkingSpaces?: number;

  // Contact (deprecating 'name' from previous versions)
  realtorName: string;
  realtorPhone: string;
  realtorEmail: string;

  // Deprecated - will keep for now to avoid breaking old data
  name: string;
  location: string;
  rooms: number;
};

export type Client = {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: number;
  // New interest fields
  interestType?: 'casa' | 'apartamento' | 'terreno' | '';
  interestBedrooms?: number;
  interestArea?: number;
}

export type Event = {
  id: string;
  title: string;
  eventType: 'reuniao' | 'visita' | 'ligacao' | 'follow-up' | 'assinatura';
  start: string; // ISO String
  end: string;   // ISO String
  description?: string;
  location?: string;
  clientId?: string;
  propertyId?: string;
  calendarId: 'andre' | 'aniversarios' | 'atende_facil' | 'tarefas';
};

export type CalendarInfo = {
  id: string;
  label: string;
  color: string;
};
