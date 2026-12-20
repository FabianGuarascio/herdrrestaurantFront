/** Forma unica de error del backend, segun API-CONTRACT.md. */
export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}
