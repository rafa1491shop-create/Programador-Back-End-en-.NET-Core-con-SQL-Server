// ── core/models/patient.model.ts ─────────────────────────────
export interface Patient {
  patientId:      number;
  documentType:   string;
  documentNumber: string;
  firstName:      string;
  lastName:       string;
  birthDate:      string;   // ISO date string
  phoneNumber:    string | null;
  email:          string | null;
  createdAt:      string;
}

export interface PatientCreate {
  documentType:   string;
  documentNumber: string;
  firstName:      string;
  lastName:       string;
  birthDate:      string;
  phoneNumber?:   string;
  email?:         string;
}

export interface PatientUpdate {
  firstName?:   string;
  lastName?:    string;
  birthDate?:   string;
  phoneNumber?: string;
  email?:       string;
}

// ── core/models/paged-result.model.ts ────────────────────────
export interface PagedResult<T> {
  data:       T[];
  totalItems: number;
  page:       number;
  pageSize:   number;
  totalPages: number;
}

// ── environments/environment.ts ───────────────────────────────
export const environment = {
  production: false,
  apiUrl: 'https://localhost:7001/api'
};
