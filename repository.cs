using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;
using PatientsAPI.Domain.Entities;
using PatientsAPI.Infrastructure.Data;

namespace PatientsAPI.Infrastructure.Repositories;

// ── Interfaz ─────────────────────────────────────────────────
public interface IPatientRepository
{
    Task<(IEnumerable<Patient> Items, int Total)> GetPagedAsync(
        int page, int pageSize, string? name, string? documentNumber);

    Task<Patient?> GetByIdAsync(int id);

    Task<bool> ExistsAsync(string docType, string docNumber, int? excludeId = null);

    Task<Patient> CreateAsync(Patient patient);

    Task<Patient> UpdateAsync(Patient patient);

    Task DeleteAsync(Patient patient);

    Task<IEnumerable<Patient>> GetCreatedAfterAsync(DateTime fromDate);
}

// ── Implementación ────────────────────────────────────────────
public class PatientRepository : IPatientRepository
{
    private readonly AppDbContext _db;

    public PatientRepository(AppDbContext db) => _db = db;

    // Listado paginado + filtros
    public async Task<(IEnumerable<Patient> Items, int Total)> GetPagedAsync(
        int page, int pageSize, string? name, string? documentNumber)
    {
        var q = _db.Patients.AsQueryable();

        if (!string.IsNullOrWhiteSpace(name))
            q = q.Where(p =>
                p.FirstName.Contains(name) || p.LastName.Contains(name));

        if (!string.IsNullOrWhiteSpace(documentNumber))
            q = q.Where(p => p.DocumentNumber == documentNumber);

        var total = await q.CountAsync();

        var items = await q
            .OrderBy(p => p.PatientId)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, total);
    }

    public Task<Patient?> GetByIdAsync(int id) =>
        _db.Patients.FirstOrDefaultAsync(p => p.PatientId == id);

    public Task<bool> ExistsAsync(string docType, string docNumber, int? excludeId = null) =>
        _db.Patients.AnyAsync(p =>
            p.DocumentType   == docType   &&
            p.DocumentNumber == docNumber &&
            (excludeId == null || p.PatientId != excludeId));

    public async Task<Patient> CreateAsync(Patient patient)
    {
        _db.Patients.Add(patient);
        await _db.SaveChangesAsync();
        return patient;
    }

    public async Task<Patient> UpdateAsync(Patient patient)
    {
        _db.Patients.Update(patient);
        await _db.SaveChangesAsync();
        return patient;
    }

    public async Task DeleteAsync(Patient patient)
    {
        _db.Patients.Remove(patient);
        await _db.SaveChangesAsync();
    }

    // Usa el stored procedure definido en SQL Server
    public async Task<IEnumerable<Patient>> GetCreatedAfterAsync(DateTime fromDate)
    {
        var param = new SqlParameter("@FromDate", fromDate);
        return await _db.Patients
            .FromSqlRaw("EXEC sp_GetPatientsCreatedAfter @FromDate", param)
            .ToListAsync();
    }
}
