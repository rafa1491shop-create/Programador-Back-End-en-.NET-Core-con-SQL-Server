// ── export.service.ts  (core/services/) ──────────────────────
// Genera CSV en el browser sin dependencias externas.
// Para Excel se puede sustituir por SheetJS (xlsx).
import { Injectable } from '@angular/core';
import { Patient }    from '../models/patient.model';

@Injectable({ providedIn: 'root' })
export class ExportService {

  // ── CSV ──────────────────────────────────────────────────────
  exportCsv(patients: Patient[], filename = 'pacientes.csv'): void {
    const headers = [
      'ID','Tipo Doc','Nro Doc','Nombres','Apellidos',
      'Fecha Nac.','Teléfono','Email','Creado'
    ];

    const rows = patients.map(p => [
      p.patientId,
      p.documentType,
      p.documentNumber,
      p.firstName,
      p.lastName,
      p.birthDate,
      p.phoneNumber ?? '',
      p.email       ?? '',
      p.createdAt
    ]);

    const csv = [headers, ...rows]
      .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    this.download(csv, filename, 'text/csv;charset=utf-8;');
  }

  // ── Excel (usando SheetJS) ────────────────────────────────────
  // npm install xlsx
  async exportExcel(patients: Patient[], filename = 'pacientes.xlsx'): Promise<void> {
    const XLSX = await import('xlsx');

    const wsData = patients.map(p => ({
      ID:            p.patientId,
      'Tipo Doc':    p.documentType,
      'Nro Doc':     p.documentNumber,
      Nombres:       p.firstName,
      Apellidos:     p.lastName,
      'Fecha Nac.':  p.birthDate,
      Teléfono:      p.phoneNumber ?? '',
      Email:         p.email       ?? '',
      Creado:        p.createdAt
    }));

    const ws  = XLSX.utils.json_to_sheet(wsData);
    const wb  = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Pacientes');
    XLSX.writeFile(wb, filename);
  }

  private download(content: string, filename: string, mimeType: string): void {
    const blob = new Blob(['\uFEFF' + content], { type: mimeType }); // BOM para UTF-8
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}


// ── Uso en patient-list.component.ts ─────────────────────────
// Inyectar ExportService y agregar:

/*
  exportDialogVisible = false;
  exportFromDate: Date | null = null;
  exporting = false;

  openExportDialog(): void { this.exportDialogVisible = true; }

  doExport(format: 'csv' | 'excel'): void {
    if (!this.exportFromDate) return;
    this.exporting = true;
    const iso = this.exportFromDate.toISOString();
    this.svc.getCreatedAfter(iso).subscribe({
      next: async patients => {
        if (format === 'csv')   this.exportSvc.exportCsv(patients);
        if (format === 'excel') await this.exportSvc.exportExcel(patients);
        this.exporting = false;
        this.exportDialogVisible = false;
      },
      error: () => this.exporting = false
    });
  }
*/

// ── Fragment HTML para el modal de exportación ────────────────
/*
<button pButton label="Exportar" icon="pi pi-download"
        class="p-button-outlined" (click)="openExportDialog()"></button>

<p-dialog header="Exportar Pacientes" [(visible)]="exportDialogVisible" [modal]="true" [style]="{width:'380px'}">
  <div class="field">
    <label>Creados después de</label>
    <p-calendar [(ngModel)]="exportFromDate" dateFormat="dd/mm/yy" [showIcon]="true"></p-calendar>
  </div>
  <ng-template pTemplate="footer">
    <button pButton label="Exportar CSV"   icon="pi pi-file"       [loading]="exporting"
            (click)="doExport('csv')"   [disabled]="!exportFromDate || exporting"></button>
    <button pButton label="Exportar Excel" icon="pi pi-file-excel" [loading]="exporting"
            (click)="doExport('excel')" [disabled]="!exportFromDate || exporting"></button>
  </ng-template>
</p-dialog>
*/
