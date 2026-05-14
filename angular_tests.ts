// ══════════════════════════════════════════════════════════════
// patient.service.spec.ts
// ══════════════════════════════════════════════════════════════
import { TestBed }                           from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PatientService }                    from './patient.service';
import { Patient, PagedResult }              from '../../core/models/patient.model';
import { environment }                       from '../../../environments/environment';

describe('PatientService', () => {
  let svc:  PatientService;
  let http: HttpTestingController;
  const base = `${environment.apiUrl}/patients`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports:   [HttpClientTestingModule],
      providers: [PatientService]
    });
    svc  = TestBed.inject(PatientService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  // ── Test 1: getAll() emite el resultado paginado ────────────
  it('getAll() debe retornar un PagedResult', () => {
    const mock: PagedResult<Patient> = {
      data:       [{ patientId: 1, documentType: 'CC', documentNumber: '123',
                     firstName: 'Juan', lastName: 'Pérez', birthDate: '1990-01-01',
                     phoneNumber: null, email: null, createdAt: new Date().toISOString() }],
      totalItems: 1, page: 1, pageSize: 10, totalPages: 1
    };

    svc.getAll().subscribe(r => {
      expect(r.totalItems).toBe(1);
      expect(r.data.length).toBe(1);
      expect(r.data[0].firstName).toBe('Juan');
    });

    const req = http.expectOne(`${base}?page=1&pageSize=10`);
    expect(req.request.method).toBe('GET');
    req.flush(mock);
  });

  // ── Test 2: getById() llama al endpoint correcto ────────────
  it('getById(5) debe hacer GET a /patients/5', () => {
    const mock: Patient = {
      patientId: 5, documentType: 'CC', documentNumber: '999',
      firstName: 'Ana', lastName: 'López', birthDate: '1985-06-15',
      phoneNumber: '3001234567', email: 'ana@test.com',
      createdAt: new Date().toISOString()
    };

    svc.getById(5).subscribe(p => {
      expect(p.patientId).toBe(5);
      expect(p.firstName).toBe('Ana');
    });

    const req = http.expectOne(`${base}/5`);
    expect(req.request.method).toBe('GET');
    req.flush(mock);
  });

  // ── Test 3: create() hace POST con el body correcto ─────────
  it('create() debe hacer POST y retornar el paciente creado', () => {
    const dto  = { documentType: 'CC', documentNumber: '777',
                   firstName: 'Luis', lastName: 'Gómez', birthDate: '2000-03-20' };
    const mock: Patient = { ...dto, patientId: 10, phoneNumber: null,
                            email: null, createdAt: new Date().toISOString() };

    svc.create(dto).subscribe(p => {
      expect(p.patientId).toBe(10);
    });

    const req = http.expectOne(base);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.firstName).toBe('Luis');
    req.flush(mock);
  });

  // ── Test 4: delete() hace DELETE al endpoint correcto ───────
  it('delete(3) debe hacer DELETE a /patients/3', () => {
    svc.delete(3).subscribe();

    const req = http.expectOne(`${base}/3`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});


// ══════════════════════════════════════════════════════════════
// patient-list.component.spec.ts
// ══════════════════════════════════════════════════════════════
import { ComponentFixture, TestBed }  from '@angular/core/testing';
import { RouterTestingModule }        from '@angular/router/testing';
import { of }                         from 'rxjs';
import { PatientListComponent }       from './patient-list.component';
import { PatientService }             from '../../services/patient.service';
import { ConfirmationService, MessageService } from 'primeng/api';
import { NO_ERRORS_SCHEMA }           from '@angular/core';

const mockPaged = {
  data:       [{ patientId: 1, documentType: 'CC', documentNumber: '1',
                 firstName: 'X', lastName: 'Y', birthDate: '2000-01-01',
                 phoneNumber: null, email: null, createdAt: new Date().toISOString() }],
  totalItems: 1, page: 1, pageSize: 10, totalPages: 1
};

describe('PatientListComponent', () => {
  let comp:    PatientListComponent;
  let fixture: ComponentFixture<PatientListComponent>;
  let svcSpy:  jasmine.SpyObj<PatientService>;

  beforeEach(async () => {
    svcSpy = jasmine.createSpyObj('PatientService', ['getAll', 'delete']);
    svcSpy.getAll.and.returnValue(of(mockPaged));

    await TestBed.configureTestingModule({
      declarations: [PatientListComponent],
      imports:      [RouterTestingModule],
      providers:    [
        { provide: PatientService,    useValue: svcSpy },
        { provide: MessageService,    useValue: { add: jasmine.createSpy() } },
        { provide: ConfirmationService, useValue: { confirm: jasmine.createSpy() } }
      ],
      schemas: [NO_ERRORS_SCHEMA]   // ignora componentes de PrimeNG en el test
    }).compileComponents();

    fixture = TestBed.createComponent(PatientListComponent);
    comp    = fixture.componentInstance;
    fixture.detectChanges();
  });

  // ── Test 5: se inicializa y carga pacientes ─────────────────
  it('debe cargar pacientes al iniciar', () => {
    expect(svcSpy.getAll).toHaveBeenCalledWith(1, 10, undefined, undefined);
    expect(comp.patients.length).toBe(1);
    expect(comp.totalItems).toBe(1);
  });

  // ── Test 6: onClear() resetea filtros y recarga ─────────────
  it('onClear() debe resetear filtros y llamar a load()', () => {
    comp.filterName = 'Juan';
    comp.filterDoc  = '123';
    comp.onClear();
    expect(comp.filterName).toBe('');
    expect(comp.filterDoc).toBe('');
    expect(svcSpy.getAll).toHaveBeenCalledTimes(2); // 1 ngOnInit + 1 onClear
  });

  // ── Test 7: onPageChange() actualiza page y recarga ─────────
  it('onPageChange() debe actualizar la página correctamente', () => {
    comp.onPageChange({ page: 1, rows: 10 }); // PrimeNG page es 0-based → page=2
    expect(comp.page).toBe(2);
    expect(svcSpy.getAll).toHaveBeenCalledWith(2, 10, undefined, undefined);
  });
});
