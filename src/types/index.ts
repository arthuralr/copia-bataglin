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
