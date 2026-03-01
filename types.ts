export interface Source {
  title: string;
  uri: string;
}

export interface SearchState {
  isLoading: boolean;
  error: string | null;
  data: ControversyReport | null;
}

export interface ControversyReport {
  companyName: string;
  summary: string; // The raw markdown text
  sources: Source[];
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface GroundingMetadata {
  groundingChunks?: GroundingChunk[];
}
