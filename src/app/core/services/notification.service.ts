import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  /**
   * Muestra una alerta de éxito
   */
  success(title: string, message?: string): Promise<any> {
    return Swal.fire({
      icon: 'success',
      title: title,
      text: message || '',
      confirmButtonText: 'Aceptar',
      confirmButtonColor: '#4CAF50',
      allowOutsideClick: false,
      allowEscapeKey: false
    });
  }

  /**
   * Muestra una alerta de error
   */
  error(title: string, message?: string): Promise<any> {
    return Swal.fire({
      icon: 'error',
      title: title,
      text: message || '',
      confirmButtonText: 'Aceptar',
      confirmButtonColor: '#f44336',
      allowOutsideClick: false,
      allowEscapeKey: false
    });
  }

  /**
   * Muestra una alerta de advertencia
   */
  warning(title: string, message?: string): Promise<any> {
    return Swal.fire({
      icon: 'warning',
      title: title,
      text: message || '',
      confirmButtonText: 'Aceptar',
      confirmButtonColor: '#ff9800',
      allowOutsideClick: false,
      allowEscapeKey: false
    });
  }

  /**
   * Muestra una alerta de información
   */
  info(title: string, message?: string): Promise<any> {
    return Swal.fire({
      icon: 'info',
      title: title,
      text: message || '',
      confirmButtonText: 'Aceptar',
      confirmButtonColor: '#2196F3',
      allowOutsideClick: false,
      allowEscapeKey: false
    });
  }

  /**
   * Muestra un diálogo de confirmación
   */
  confirm(title: string, message?: string, confirmText: string = 'Confirmar', cancelText: string = 'Cancelar'): Promise<boolean> {
    return Swal.fire({
      icon: 'question',
      title: title,
      text: message || '',
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      confirmButtonColor: '#4CAF50',
      cancelButtonColor: '#f44336',
      allowOutsideClick: false,
      allowEscapeKey: false
    }).then(result => result.isConfirmed);
  }

  /**
   * Muestra una alerta de validación
   */
  validationError(title: string, errors: string[]): Promise<any> {
    const errorList = errors.map(err => `• ${err}`).join('<br>');
    return Swal.fire({
      icon: 'error',
      title: title,
      html: errorList,
      confirmButtonText: 'Aceptar',
      confirmButtonColor: '#f44336',
      allowOutsideClick: false,
      allowEscapeKey: false
    });
  }

  /**
   * Muestra un loading
   */
  loading(title: string = 'Cargando...'): void {
    Swal.fire({
      title: title,
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
  }

  /**
   * Cierra el loading
   */
  closeLoading(): void {
    Swal.close();
  }
}
