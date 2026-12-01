export enum Role {
  DEV = 'DEV',
  SUPERADMIN = 'SUPERADMIN',
  APOSTOL = 'APOSTOL',
  PASTOR = 'PASTOR',
  LIDER_RED_CELULAS = 'LIDER_RED_CELULAS',
  LIDER_CELULA = 'LIDER_CELULA',
  DISCIPULO = 'DISCIPULO',
  HERMANO_MAYOR = 'HERMANO_MAYOR',
  HERMANO_NUEVO = 'HERMANO_NUEVO'
}

export enum EventType {
  CELULA = 'Célula',
  RED = 'Red',
  JOVENES = 'Jóvenes'
}

export enum Proceso {
  ALTAR = 'Altar',
  GRUPO = 'Grupo',
  EXPERIENCIA = 'Experiencia',
  EDDI = 'EDDI',
  EDDI2 = 'EDDI 2',
  EDDI3 = 'EDDI 3',
  DISCIPULO = 'Discípulo',
  LIDER_CELULA = 'Líder de Célula',
  EDEM = 'EDEM',
}

export type Cell = 'Vida' | 'Nissi' | 'Zaeta' | 'Sion' | 'Maranata' | 'Alpha y Omega' | 'Red Apostólica';
export type ObservationAuthorRole = 'pastor' | 'lider' | 'discipulo';

export interface ProcessObservation {
  text: string;
  author: {
    name: string;
    role: ObservationAuthorRole;
  };
  createdAt: string;
}

export interface AltarStage {
  realizadoPor?: string[];
  fechaInicio?: string;
  fechaFin?: string;
  observaciones?: ProcessObservation[];
}

export interface GrupoStage {
  fechaInicio?: string;
  fechaFin?: string;
  observaciones?: ProcessObservation[];
}

export interface ExperienciaStage {
  fechaRealizacion?: string;
  observaciones?: ProcessObservation[];
}

export interface BautismoStage {
  fechaRealizacion?: string;
  observaciones?: ProcessObservation[];
}

export interface EDDIExamGrade {
  id: string;
  materia: string;
  modulo?: string;
  fecha?: string;
  nota: number;
  estado?: 'APROBADO' | 'REPROBADO' | 'EN_CURSO';
  observacion?: string;
}

export interface EDDIStage {
  fechaInicio?: string;
  fechaFin?: string;
  observaciones?: ProcessObservation[];
  notasExamenes?: EDDIExamGrade[];
}

export interface DiscipuloStage {
  fechaInicio?: string;
  observaciones?: ProcessObservation[];
}

export interface ExperienciaEnvioStage {
  fechaRealizacion?: string;
  observaciones?: ProcessObservation[];
}

export interface EDEMExamGrade {
  id: string;
  materia: string;
  modulo?: string;
  fecha?: string;
  nota: number;
  estado?: 'APROBADO' | 'REPROBADO' | 'EN_CURSO';
  observacion?: string;
}

export interface EDEMStage {
  fechaInicio?: string;
  fechaFin?: string;
  observaciones?: ProcessObservation[];
  notasExamenes?: EDEMExamGrade[];
}

export interface Acompanamiento {
  acompananteName?: string;
  liderCelulaName?: string;
  pastorName?: string;
  apostolName?: string;
  celulaName: Cell;
}

export interface Observation {
  id: string;
  date: string;
  author: string;
  text: string;
}

export interface LiderCelulaStage {
  fechaInicio?: string;
  fechaFin?: string;
  observaciones?: ProcessObservation[];
}

export interface Brother {
  id: string;
  name: string;
  email?: string;
  fotoUrl?: string;
  edad?: number;
  fechaNacimiento?: string;
  telefono?: string;
  role: Role;
  procesoActual: Proceso;
  acompanamiento: Acompanamiento;
  altar?: AltarStage;
  grupo?: GrupoStage;
  experiencia?: ExperienciaStage;
  bautismo?: BautismoStage;
  eddi?: EDDIStage;
  discipulo?: DiscipuloStage;
  eddi2?: EDDIStage;
  eddi3?: EDDIStage;
  experienciaEnvio?: ExperienciaEnvioStage;
  liderCelula?: LiderCelulaStage;
  edem?: EDEMStage;
  observations: Observation[];
  disciples?: string[];
}

export interface BrotherPhotoDraft {
  brotherId: string;
  file: File;
  previewUrl: string;
  source: 'camera' | 'gallery';
}

export interface Event {
  id: string;
  title: string;
  type: EventType;
  date: string;
  time: string;
  cell: string;
  organizerCell: Cell;
  invitedCells?: Cell[];
}

export interface User {
  id: string;
  name: string;
  email?: string;
  hermanoId?: string;
  role: Role;
  primaryCell?: Cell;
  coveredCells?: Cell[];
}

