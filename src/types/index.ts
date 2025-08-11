export type PropertyImage = {
  url: string;
  public_id: string;
}

export type PropertyDocument = {
  id: string;
  name: string;
  url: string;
  public_id: string;
  createdAt: number;
}

export type Property = {
  id: string;
  imageUrls: PropertyImage[];
  description: string;
  createdAt: number;
  documents?: { [id: string]: PropertyDocument };
  status?: 'ativo' | 'arquivado';
  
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
  lead?: boolean;
  viewed?: boolean;
  pipelineStatus?: string;
  source?: string;
  birthDate?: string;
  // New interest fields
  interestType?: 'casa' | 'apartamento' | 'terreno' | '';
  interestBedrooms?: number;
  interestArea?: number;
  interestPropertyId?: string;
  interestPropertyReference?: string;
  interestMinPrice?: number;
  interestMaxPrice?: number;
  interestService?: string;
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
  priority: 'baixa' | 'media' | 'alta';
};

export type Transaction = {
  id: string;
  type: 'income' | 'expense';
  description: string;
  amount: number;
  date: string; // ISO String
  categoryId: string;
  propertyId?: string;
  createdAt: number;
};

export type Category = {
    id: string;
    name: string;
    type: 'income' | 'expense';
}

export type UserProfile = {
    uid: string;
    name: string;
    email: string;
    role: 'admin' | 'colaborador';
}
