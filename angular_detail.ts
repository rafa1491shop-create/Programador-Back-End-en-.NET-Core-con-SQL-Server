// ── patient-detail.component.ts ──────────────────────────────
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Patient } from '../../../core/models/patient.model';
import { PatientService } from '../../services/patient.service';

@Component({
  selector: 'app-patient-detail',
  templateUrl: './patient-detail.component.html'
})
export class PatientDetailComponent implements OnInit {

  patient?: Patient;
  loading = false;

  constructor(
    private svc:   PatientService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loading = true;
    this.svc.getById(id).subscribe({
      next:  p  => { this.patient = p; this.loading = false; },
      error: () => this.loading = false
    });
  }

  goBack(): void  { this.router.navigate(['/patients']); }
  edit():   void  { this.router.navigate(['/patients', this.patient!.patientId, 'edit']); }
}

// ── patient-detail.component.html ────────────────────────────
/*
<div class="card" *ngIf="!loading; else spinner">
  <div class="flex justify-content-between align-items-center mb-3">
    <h2>Detalle del Paciente</h2>
    <div class="flex gap-2">
      <button pButton label="Editar" icon="pi pi-pencil" (click)="edit()"></button>
      <button pButton label="Volver" icon="pi pi-arrow-left"
              class="p-button-secondary" (click)="goBack()"></button>
    </div>
  </div>

  <p-card *ngIf="patient">
    <div class="grid">
      <div class="col-12 md:col-6">
        <p><strong>Tipo Documento:</strong> {{ patient.documentType }}</p>
        <p><strong>Número Documento:</strong> {{ patient.documentNumber }}</p>
        <p><strong>Nombres:</strong> {{ patient.firstName }}</p>
        <p><strong>Apellidos:</strong> {{ patient.lastName }}</p>
      </div>
      <div class="col-12 md:col-6">
        <p><strong>Fecha de Nacimiento:</strong> {{ patient.birthDate | date:'dd/MM/yyyy' }}</p>
        <p><strong>Teléfono:</strong> {{ patient.phoneNumber ?? '—' }}</p>
        <p><strong>Email:</strong> {{ patient.email ?? '—' }}</p>
        <p><strong>Creado:</strong> {{ patient.createdAt | date:'dd/MM/yyyy HH:mm' }}</p>
      </div>
    </div>
  </p-card>
</div>

<ng-template #spinner>
  <div class="flex justify-content-center mt-5">
    <p-progressSpinner></p-progressSpinner>
  </div>
</ng-template>
*/
