import { ONESIGNAL_APP_ID } from '../../../services/onesignal';
import { supabaseNotificationsService } from '../../../services/notifications/supabaseNotificationsService';
import { FichaBienvenida } from '../types';

export interface OneSignalDerivacionPayload {
  ficha: FichaBienvenida;
  destinatario: {
    id: string;
    nombre: string;
    rol: string;
    celula?: string;
  };
  derivadoPor: {
    id: string;
    nombre: string;
  };
  notas?: string;
}

export interface OneSignalNotificationResult {
  ok: boolean;
  message: string;
  simulated: boolean;
  notificationId?: string;
  timestamp: string;
  payloadSummary: {
    titulo: string;
    mensaje: string;
    destinatario: string;
    nuevoHermano: string;
    celula: string;
  };
}

/**
 * Servicio preparado para disparar la notificación de OneSignal
 * cuando el Pastor Principal deriva un nuevo hermano a un líder o pastor.
 */
export const onesignalPrimerosPasosService = {
  /**
   * Prepara y envía la notificación de derivación pastoral a OneSignal.
   */
  async notificarDerivacion(
    data: OneSignalDerivacionPayload
  ): Promise<OneSignalNotificationResult> {
    const timestamp = new Date().toISOString();
    const titulo = `¡Nuevo Hermano Derivado! - CMV`;
    const mensaje = `${data.destinatario.nombre}, el ${data.derivadoPor.nombre} te derivó a ${data.ficha.nombreCompleto} (${data.ficha.celulaRecibe}) para acompañamiento de Primeros Pasos.${data.notas ? ` Nota: "${data.notas}"` : ''}`;

    const payloadSummary = {
      titulo,
      mensaje,
      destinatario: `${data.destinatario.nombre} (${data.destinatario.rol})`,
      nuevoHermano: data.ficha.nombreCompleto,
      celula: data.ficha.celulaRecibe,
    };

    console.group(`🔔 [OneSignal Primeros Pasos] Notificación para ${data.destinatario.nombre}`);
    console.log('App ID:', ONESIGNAL_APP_ID);
    console.log('Destinatario ID:', data.destinatario.id);
    console.log('Destinatario Nombre:', data.destinatario.nombre);
    console.log('Hermano Ficha:', data.ficha);
    console.log('Mensaje:', mensaje);
    console.groupEnd();

    const dispatchResult = await supabaseNotificationsService.dispatchNotification({
      recipientUserId: data.destinatario.id,
      targetCell: data.ficha.celulaRecibe,
      tipo: 'primeros_pasos_derivacion',
      titulo,
      mensaje,
      link: '/primeros-pasos',
      metadata: {
        fichaId: data.ficha.id,
        hermanoNombre: data.ficha.nombreCompleto,
        telefono: data.ficha.telefono,
        celula: data.ficha.celulaRecibe,
      },
      createdBy: data.derivadoPor.id,
    });

    if (dispatchResult.pushSent) {
      return {
        ok: true,
        message: `Notificación enviada a ${data.destinatario.nombre} (${data.destinatario.rol})`,
        simulated: false,
        notificationId: `notif-${Date.now()}`,
        timestamp,
        payloadSummary,
      };
    }

    // Modo preparado / bandeja interna guardada
    return {
      ok: true,
      message: `Notificación interna enviada a ${data.destinatario.nombre} (${data.destinatario.rol})`,
      simulated: true,
      notificationId: `onesignal-ready-${Date.now()}`,
      timestamp,
      payloadSummary,
    };
  },
};
