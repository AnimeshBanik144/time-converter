export interface TimezoneOption {
  value: string; // IANA timezone string (e.g., "America/New_York")
  label: string; // Display name
  offset?: string; // GMT offset
}

export interface TimeState {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  zone: string; // IANA timezone
}

export interface AiInsight {
  text: string;
  isLoading: boolean;
  error?: string;
}

export interface Preset {
  id: string;
  name: string;
  sourceZone: string;
  targetZone: string;
}

export interface SavedEvent {
  id: string;
  label: string;
  date: string;
  time: string;
  zone: string;
}