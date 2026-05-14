import { Injectable } from '@angular/core';
import {
  HttpRequest, HttpHandler, HttpEvent,
  HttpInterceptor, HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MessageService } from 'primeng/api';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(private msg: MessageService) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((err: HttpErrorResponse) => {
        let summary = 'Error';
        let detail  = 'Ocurrió un error inesperado.';

        if (err.status === 0) {
          detail = 'No se pudo conectar con el servidor.';
        } else if (err.status === 404) {
          detail = 'Recurso no encontrado.';
        } else if (err.status === 409) {
          detail  = err.error?.message ?? 'Conflicto de datos.';
          summary = 'Duplicado';
        } else if (err.status === 400) {
          // Puede traer un objeto con errores de validación
          const errors: string[] = err.error?.errors
            ? Object.values(err.error.errors).flat() as string[]
            : [err.error?.message ?? 'Datos inválidos.'];
          detail = errors.join(' | ');
        } else if (err.status >= 500) {
          detail = 'Error interno del servidor.';
        }

        this.msg.add({ severity: 'error', summary, detail, life: 5000 });
        return throwError(() => err);
      })
    );
  }
}
