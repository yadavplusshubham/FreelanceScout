
export interface BusinessLead {
  id: string;
  name: string;
  address: string;
  rating?: number;
  userRatingCount?: number;
  website?: string;
  mapsUrl: string;
  summary: string;
  potentialNeed: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  password?: string; // Simulated
  savedLeads: BusinessLead[];
}

export interface SearchState {
  service: string;
  location: string;
  isLoading: boolean;
  error: string | null;
  results: BusinessLead[];
}

export interface GroundingChunk {
  maps?: {
    uri: string;
    title: string;
  };
}
