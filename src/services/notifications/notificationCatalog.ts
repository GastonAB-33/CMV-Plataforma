export type NotificationCategory =
  | 'Primeros Pasos'
  | 'Línea de Vida'
  | 'Escuelas'
  | 'Eventos'
  | 'Administración';

export type NotificationType =
  | 'primeros_pasos_nueva_ficha'
  | 'primeros_pasos_derivacion'
  | 'primeros_pasos_recordatorio'
  | 'altar_asignado'
  | 'avance_etapa'
  | 'proceso_interrumpido'
  | 'nueva_observacion'
  | 'escuela_inscripcion'
  | 'escuela_calificacion'
  | 'escuela_material'
  | 'evento_nuevo'
  | 'evento_recordatorio'
  | 'evento_media_pendiente'
  | 'acceso_habilitado';

export interface NotificationCatalogItem {
  tipo: NotificationType;
  categoria: NotificationCategory;
  titulo: string;
  descripcion: string;
  rolesSugeridos: string;
  defaultInApp: boolean;
  defaultPush: boolean;
}

export const NOTIFICATION_CATALOG: NotificationCatalogItem[] = [
  {
    tipo: 'primeros_pasos_nueva_ficha',
    categoria: 'Primeros Pasos',
    titulo: 'Nueva ficha de bienvenida',
    descripcion: 'Cuando se registra un nuevo creyente asignado a tu célula.',
    rolesSugeridos: 'Pastor, Líder de Célula',
    defaultInApp: true,
    defaultPush: true,
  },
  {
    tipo: 'primeros_pasos_derivacion',
    categoria: 'Primeros Pasos',
    titulo: 'Hermano derivado a tu cuidado',
    descripcion: 'Cuando un pastor o líder te deriva una ficha para acompañar.',
    rolesSugeridos: 'Líder, Discípulo, Hermano Mayor',
    defaultInApp: true,
    defaultPush: true,
  },
  {
    tipo: 'primeros_pasos_recordatorio',
    categoria: 'Primeros Pasos',
    titulo: 'Recordatorio de ficha pendiente (48 hs)',
    descripcion: 'Si una ficha que pidió contacto sigue sin seguimiento tras 48 horas.',
    rolesSugeridos: 'Líder de Célula, Responsable',
    defaultInApp: true,
    defaultPush: false,
  },
  {
    tipo: 'altar_asignado',
    categoria: 'Línea de Vida',
    titulo: 'Nuevo Altar asignado',
    descripcion: 'Cuando te asignan el acompañamiento de un hermano en etapa de Altar.',
    rolesSugeridos: 'Discípulo, Hermano Mayor',
    defaultInApp: true,
    defaultPush: true,
  },
  {
    tipo: 'avance_etapa',
    categoria: 'Línea de Vida',
    titulo: 'Avance de etapa espiritual',
    descripcion: 'Cuando un hermano de tu célula avanza de etapa (Altar, Grupo, Experiencia, EDDI, Discípulo).',
    rolesSugeridos: 'Pastor, Líder de Célula',
    defaultInApp: true,
    defaultPush: false,
  },
  {
    tipo: 'proceso_interrumpido',
    categoria: 'Línea de Vida',
    titulo: 'Alerta de proceso interrumpido',
    descripcion: 'Cuando se marca un proceso como interrumpido en tu célula o cobertura.',
    rolesSugeridos: 'Pastor, Líder de Red, Líder de Célula',
    defaultInApp: true,
    defaultPush: true,
  },
  {
    tipo: 'nueva_observacion',
    categoria: 'Línea de Vida',
    titulo: 'Nueva observación pastoral',
    descripcion: 'Cuando se registra una nota de seguimiento sobre un hermano a tu cargo.',
    rolesSugeridos: 'Líder de Célula, Discípulo',
    defaultInApp: true,
    defaultPush: false,
  },
  {
    tipo: 'escuela_inscripcion',
    categoria: 'Escuelas',
    titulo: 'Inscripción a Escuela (EDDI / EDEM)',
    descripcion: 'Cuando un hermano de tu célula se inscribe o es inscrito en una cohorte.',
    rolesSugeridos: 'Líder de Célula, Alumno',
    defaultInApp: true,
    defaultPush: false,
  },
  {
    tipo: 'escuela_calificacion',
    categoria: 'Escuelas',
    titulo: 'Calificación de examen cargada',
    descripcion: 'Cuando se carga o actualiza una nota en EDDI o EDEM.',
    rolesSugeridos: 'Alumno, Líder de Célula',
    defaultInApp: true,
    defaultPush: true,
  },
  {
    tipo: 'escuela_material',
    categoria: 'Escuelas',
    titulo: 'Nuevo material de estudio',
    descripcion: 'Cuando se publica nuevo material de estudio en Escuelas.',
    rolesSugeridos: 'Discípulo, Líder de Célula',
    defaultInApp: true,
    defaultPush: false,
  },
  {
    tipo: 'evento_nuevo',
    categoria: 'Eventos',
    titulo: 'Nuevo evento o invitación',
    descripcion: 'Cuando se publica un evento de red o se invita a tu célula.',
    rolesSugeridos: 'Toda la congregación',
    defaultInApp: true,
    defaultPush: true,
  },
  {
    tipo: 'evento_recordatorio',
    categoria: 'Eventos',
    titulo: 'Recordatorio de evento (24 hs antes)',
    descripcion: 'Aviso previo para recordar un próximo evento de tu célula o red.',
    rolesSugeridos: 'Toda la congregación',
    defaultInApp: true,
    defaultPush: true,
  },
  {
    tipo: 'evento_media_pendiente',
    categoria: 'Eventos',
    titulo: 'Multimedia pendiente de moderación',
    descripcion: 'Cuando un hermano sube fotos o videos de un evento para aprobar.',
    rolesSugeridos: 'Pastor, Apóstol, Superadmin, Dev',
    defaultInApp: true,
    defaultPush: true,
  },
  {
    tipo: 'acceso_habilitado',
    categoria: 'Administración',
    titulo: 'Nuevo acceso habilitado en Whitelist',
    descripcion: 'Confirmación cuando se da de alta o habilita un nuevo usuario.',
    rolesSugeridos: 'Pastor, Apóstol, Superadmin, Dev',
    defaultInApp: true,
    defaultPush: false,
  },
];
