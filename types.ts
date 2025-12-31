
export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  GENERATOR = 'GENERATOR',
  ANALYZER = 'ANALYZER',
  RESEARCH = 'RESEARCH',
  FIELD = 'FIELD',
  SETTINGS = 'SETTINGS',
}

export enum Country {
  FRANCE = 'France',
  CONGO = 'Congo',
}

export enum DocumentType {
  SIGNIFICATION = 'Signification d\'Acte',
  COMMANDEMENT = 'Commandement de Payer',
  CONSTAT = 'Constat Standard',
  SAISIE = 'Rapport de Saisie',
  RELANCE = 'Courrier de Relance',
}

export interface BailiffProfile {
  nom: string;
  titre: string;
  adresse: string;
  telephone: string;
  email: string;
  bancaire: string;
  ville: string;
}

export interface DocumentRequest {
  type: DocumentType;
  country: Country;
  requerant: string;
  destinataire: string;
  referenceDossier: string;
  details: string;
}

export interface SolvencyRequest {
  debtorInfo: string;
  financialData: string;
}

export interface ResearchRequest {
  query: string;
}

export interface FieldObservationRequest {
  image?: string;
  audioNote?: string;
  context?: string;
}

export interface HistoryItem {
  id: string;
  date: string;
  type: string;
  reference: string;
  parties: string;
  content: string;
  formData?: DocumentRequest | SolvencyRequest | ResearchRequest | FieldObservationRequest;
  itemType: 'DOC' | 'ANALYSIS' | 'RESEARCH' | 'FIELD';
  sources?: { uri: string; title: string }[];
  imageUrl?: string;
}
