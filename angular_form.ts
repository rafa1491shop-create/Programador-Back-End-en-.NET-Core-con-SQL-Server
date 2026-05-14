// ── patient-form.component.ts ────────────────────────────────
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { PatientService } from '../../services/patient.service';

@Component({
  selector: 'app-patient-form',
  templateUrl: './patient-form.component.html'
})
export class PatientFormComponent implements OnInit {

  form!:    FormGroup;
  isEdit  = false;
  loading = false;
  saving  = false;
  patientId?: number;

  docTypes = ['CC', 'TI', 'CE', 'PAS', 'RC'];

  constructor(
    private fb:    FormBuilder,
    private svc:   PatientService,
    private route: ActivatedRoute,
    private router: Router,
    private msg:   MessageService
  ) {}

  ngOnInit(): void {
    this.buildForm();

    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEdit    = true;
      this.patientId = +id;
      this.loadPatient(this.patientId);
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      documentType:   ['CC',  Validators.required],
      documentNumber: ['',    [Validators.required, Validators.maxLength(20)]],
      firstName:      ['',    [Validators.required, Validators.maxLength(80)]],
      lastName:       ['',    [Validators.required, Validators.maxLength(80)]],
      birthDate:      [null,  Validators.required],
      phoneNumber:    [''],
      email:          ['',    Validators.email]
    });

    // En edición no se puede cambiar documento
    if (this.isEdit) {
      this.form.get('documentType')!.disable();
      this.form.get('documentNumber')!.disable();
    }
  }

  private loadPatient(id: number): void {
    this.loading = true;
    this.svc.getById(id).subscribe({
      next: p => {
        this.form.patchValue({ ...p, birthDate: new Date(p.birthDate) });
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.saving = true;
    const val = this.form.getRawValue();
    // Normalizar fecha a string ISO date
    const birthDate = (val.birthDate as Date).toISOString().split('T')[0];

    const obs = this.isEdit
      ? this.svc.update(this.patientId!, { ...val, birthDate })
      : this.svc.create({ ...val, birthDate });

    obs.subscribe({
      next: () => {
        this.saving = false;
        this.msg.add({ severity: 'success', summary: 'Guardado', detail: 'Paciente guardado correctamente.' });
        this.router.navigate(['/patients']);
      },
      error: () => this.saving = false
    });
  }

  cancel(): void { this.router.navigate(['/patients']); }

  // Helper para mostrar errores en la plantilla
  hasErr(field: string, err: string): boolean {
    const c = this.form.get(field);
    return !!(c?.touched && c.hasError(err));
  }
}


// ── patient-form.component.html (resumen) ────────────────────
/*
<div class="card" *ngIf="!loading; else spinner">
  <h2>{{ isEdit ? 'Editar' : 'Nuevo' }} Paciente</h2>
  <form [formGroup]="form" (ngSubmit)="save()">

    <div class="field">
      <label>Tipo Documento *</label>
      <p-dropdown formControlName="documentType" [options]="docTypes"></p-dropdown>
    </div>

    <div class="field">
      <label>Número Documento *</label>
      <input pInputText formControlName="documentNumber" />
      <small class="p-error" *ngIf="hasErr('documentNumber','required')">Requerido</small>
    </div>

    <div class="field">
      <label>Nombres *</label>
      <input pInputText formControlName="firstName" />
      <small class="p-error" *ngIf="hasErr('firstName','required')">Requerido</small>
    </div>

    <div class="field">
      <label>Apellidos *</label>
      <input pInputText formControlName="lastName" />
    </div>

    <div class="field">
      <label>Fecha Nacimiento *</label>
      <p-calendar formControlName="birthDate" dateFormat="dd/mm/yy" [showIcon]="true"></p-calendar>
    </div>

    <div class="field">
      <label>Teléfono</label>
      <input pInputText formControlName="phoneNumber" />
    </div>

    <div class="field">
      <label>Email</label>
      <input pInputText formControlName="email" type="email" />
      <small class="p-error" *ngIf="hasErr('email','email')">Email inválido</small>
    </div>

    <div class="flex gap-2">
      <button pButton label="Cancelar" class="p-button-secondary" type="button" (click)="cancel()"></button>
      <button pButton label="Guardar"  type="submit" [loading]="saving" [disabled]="saving"></button>
    </div>
  </form>
</div>

<ng-template #spinner>
  <p-progressSpinner></p-progressSpinner>
</ng-template>
*/
