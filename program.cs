// ══════════════════════════════════════════════════════════════
// Program.cs
// ══════════════════════════════════════════════════════════════
using Microsoft.EntityFrameworkCore;
using PatientsAPI.Application.Services;
using PatientsAPI.Infrastructure.Data;
using PatientsAPI.Infrastructure.Repositories;

var builder = WebApplication.CreateBuilder(args);

// ── Base de datos ──────────────────────────────────────────────
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// ── Inyección de dependencias ──────────────────────────────────
builder.Services.AddScoped<IPatientRepository, PatientRepository>();
builder.Services.AddScoped<IPatientService,    PatientService>();

// ── API ────────────────────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "Patients API", Version = "v1" });
});

// ── CORS (para el frontend Angular) ───────────────────────────
builder.Services.AddCors(o => o.AddPolicy("AllowAngular", p =>
    p.WithOrigins("http://localhost:4200")
     .AllowAnyMethod()
     .AllowAnyHeader()));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowAngular");
app.UseHttpsRedirection();
app.MapControllers();

app.Run();

// ── Clase parcial para tests (acceso al WebApplication) ───────
public partial class Program { }


// ══════════════════════════════════════════════════════════════
// appsettings.json
// ══════════════════════════════════════════════════════════════
/*
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=PatientsDB;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}
*/
