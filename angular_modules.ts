// ══════════════════════════════════════════════════════════════
// app.module.ts
// ══════════════════════════════════════════════════════════════
import { NgModule }            from '@angular/core';
import { BrowserModule }       from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';

import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule }   from 'primeng/toast';

import { AppRoutingModule }  from './app-routing.module';
import { AppComponent }      from './app.component';
import { ErrorInterceptor }  from './core/interceptors/error.interceptor';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    AppRoutingModule,
    ToastModule,
  ],
  providers: [
    MessageService,
    ConfirmationService,
    { provide: HTTP_INTERCEPTORS, useClass: ErrorInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}


// ══════════════════════════════════════════════════════════════
// app-routing.module.ts
// ══════════════════════════════════════════════════════════════
import { NgModule }             from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { path: '',         redirectTo: 'patients', pathMatch: 'full' },
  {
    path: 'patients',
    loadChildren: () =>
      import('./patients/patients.module').then(m => m.PatientsModule)
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}


// ══════════════════════════════════════════════════════════════
// patients/patients-routing.module.ts
// ══════════════════════════════════════════════════════════════
import { NgModule }             from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PatientListComponent }   from './components/patient-list/patient-list.component';
import { PatientFormComponent }   from './components/patient-form/patient-form.component';
import { PatientDetailComponent } from './components/patient-detail/patient-detail.component';

const routes: Routes = [
  { path: '',         component: PatientListComponent   },
  { path: 'new',      component: PatientFormComponent   },
  { path: ':id',      component: PatientDetailComponent },
  { path: ':id/edit', component: PatientFormComponent   }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PatientsRoutingModule {}


// ══════════════════════════════════════════════════════════════
// patients/patients.module.ts
// ══════════════════════════════════════════════════════════════
import { NgModule }          from '@angular/core';
import { CommonModule }      from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

// PrimeNG
import { TableModule }        from 'primeng/table';
import { ButtonModule }       from 'primeng/button';
import { InputTextModule }    from 'primeng/inputtext';
import { DropdownModule }     from 'primeng/dropdown';
import { CalendarModule }     from 'primeng/calendar';
import { PaginatorModule }    from 'primeng/paginator';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CardModule }         from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DialogModule }       from 'primeng/dialog';

import { PatientsRoutingModule }  from './patients-routing.module';
import { PatientListComponent }   from './components/patient-list/patient-list.component';
import { PatientFormComponent }   from './components/patient-form/patient-form.component';
import { PatientDetailComponent } from './components/patient-detail/patient-detail.component';

@NgModule({
  declarations: [
    PatientListComponent,
    PatientFormComponent,
    PatientDetailComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PatientsRoutingModule,
    // PrimeNG
    TableModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    CalendarModule,
    PaginatorModule,
    ConfirmDialogModule,
    CardModule,
    ProgressSpinnerModule,
    DialogModule
  ]
})
export class PatientsModule {}
