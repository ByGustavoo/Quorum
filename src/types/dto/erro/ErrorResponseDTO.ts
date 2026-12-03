import type { ErroCampoDTO } from '@/types/dto/erro/ErroCampoDTO';

export interface ErrorResponseDTO {
  status: number;
  title: string;
  instance: string;
  type: string;
  detail: string;
  errors?: ErroCampoDTO[] | null;
}
