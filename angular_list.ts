// ── patient-list.component.ts ────────────────────────────────
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Patient, PagedResult } from '../../../core/models/patient.model';
import { PatientService } from '../../services/patient.service';

@Component({
  selector: 'app-patient-list',
  templateUrl: './patient-list.component.html'
})
export class PatientListComponent implements OnInit {

  patients:   Patient[]  = [];
  loading     = false;
  totalItems  = 0;
  page        = 1;
  pageSize    = 10;
  filterName  = '';
  filterDoc   = '';

  constructor(
    private svc:     PatientService,
    private router:  Router,
    private confirm: ConfirmationService,
    private msg:     MessageService
  ) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.svc.getAll(this.page, this.pageSize, this.filterName || undefined, this.filterDoc || undefined)
      .subscribe({
        next:     r => { this.patients = r.data; this.totalItems = r.totalItems; this.loading = false; },
        error:    () => this.loading = false
      });
  }

  onPageChange(event: { page: number; rows: number }): void {
    this.page     = event.page + 1;  // PrimeNG es 0-based
    this.pageSize = event.rows;
    this.load();
  }

  onFilter(): void { this.page = 1; this.load(); }
  onClear():  void { this.filterName = ''; this.filterDoc = ''; this.page = 1; this.load(); }

  viewDetail(id: number): void  { this.router.navigate(['/patients', id]); }
  editPatient(id: number): void { this.router.navigate(['/patients', id, 'edit']); }

  confirmDelete(patient: Patient): void {
    this.confirm.confirm({
      message: `¿Eliminar a ${patient.firstName} ${patient.lastName}?`,
      header:  'Confirmar eliminación',
      icon:    'pi pi-exclamation-triangle',
      accept:  () => this.delete(patient.patientId)
    });
  }

  private delete(id: number): void {
    this.svc.delete(id).subscribe({
      next: () => {
        this.msg.add({ severity: 'success', summary: 'Eliminado', detail: 'Paciente eliminado.' });
        this.load();
      }
    });
  }
}


// ── patient-list.component.html ──────────────────────────────
/*
<div class="card">
  <h2>Pacientes</h2>

  <!-- Filtros -->
  <div class="flex gap-2 mb-3">
    <input pInputText placeholder="Nombre" [(ngModel)]="filterName" (input)="onFilter()" />
    <input pInputText placeholder="Nro. Documento (exacto)" [(ngModel)]="filterDoc" (input)="onFilter()" />
    <button pButton label="Limpiar" icon="pi pi-times" class="p-button-secondary" (click)="onClear()"></button>
    <button pButton label="Nuevo Paciente" icon="pi pi-plus" routerLink="/patients/new"></button>
  </div>

  <!-- Tabla -->
  <p-table [value]="patients" [loading]="loading" responsiveLayout="scroll">
    <ng-template pTemplate="header">
      <tr>
        <th>Documento</th>
        <th>Nombre</th>
        <th>Apellido</th>
        <th>Email</th>
        <th>Teléfono</th>
        <th>Creado</th>
        <th>Acciones</th>
      </tr>
    </ng-template>
    <ng-template pTemplate="body" let-p>
      <tr>
        <td>{{ p.documentType }} {{ p.documentNumber }}</td>
        <td>{{ p.firstName }}</td>
        <td>{{ p.lastName }}</td>
        <td>{{ p.email }}</td>
        <td>{{ p.phoneNumber }}</td>
        <td>{{ p.createdAt | date:'dd/MM/yyyy' }}</td>
        <td>
          <button pButton icon="pi pi-eye"    class="p-button-text" (click)="viewDetail(p.patientId)"></button>
          <button pButton icon="pi pi-pencil" class="p-button-text" (click)="editPatient(p.patientId)"></button>
          <button pButton icon="pi pi-trash"  class="p-button-text p-button-danger" (click)="confirmDelete(p)"></button>
        </td>
      </tr>
    </ng-template>
    <ng-template pTemplate="emptymessage">
      <tr><td colspan="7">No hay pacientes.</td></tr>
    </ng-template>
  </p-table>

  <!-- Paginación -->
  <p-paginator
    [rows]="pageSize"
    [totalRecords]="totalItems"
    (onPageChange)="onPageChange($event)">
  </p-paginator>
</div>

<p-confirmDialog></p-confirmDialog>
*/
