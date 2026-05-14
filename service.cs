using PatientsAPI.Application.DTOs;
using PatientsAPI.Domain.Entities;
using PatientsAPI.Infrastructure.Repositories;

namespace PatientsAPI.Application.Services;

// ── Interfaz ─────────────────────────────────────────────────
public interface IPatientService
{
    Task<PagedResult<PatientResponseDto>> GetPagedAsync(
        int page, int pageSize, string? name, string? documentNumber);
    Task<PatientResponseDto?> GetByIdAsync(int id);
    Task<PatientResponseDto>  CreateAsync(PatientCreateDto dto);
    Task<PatientResponseDto?> UpdateAsync(int id, PatientUpdateDto dto);
    Task<bool>                DeleteAsync(int id);
    Task<IEnumerable<PatientResponseDto>> GetCreatedAfterAsync(DateTime fromDate);
}

// ── Implementación ────────────────────────────────────────────
public class PatientService : IPatientService
{
    private readonly IPatientRepository _repo;

    public PatientService(IPatientRepository repo) => _repo = repo;

    public async Task<PagedResult<PatientResponseDto>> GetPagedAsync(
        int page, int pageSize, string? name, string? documentNumber)
    {
        page     = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var (items, total) = await _repo.GetPagedAsync(page, pageSize, name, documentNumber);

        return new PagedResult<PatientResponseDto>
        {
            Data      = items.Select(ToDto),
            TotalItems= total,
            Page      = page,
            PageSize  = pageSize
        };
    }

    public async Task<PatientResponseDto?> GetByIdAsync(int id)
    {
        var p = await _repo.GetByIdAsync(id);
        return p is null ? null : ToDto(p);
    }

    public async Task<PatientResponseDto> CreateAsync(PatientCreateDto dto)
    {
        if (await _repo.ExistsAsync(dto.DocumentType, dto.DocumentNumber))
            throw new InvalidOperationException(
                $"Ya existe un paciente con {dto.DocumentType} {dto.DocumentNumber}.");

        var entity = new Patient
        {
            DocumentType   = dto.DocumentType,
            DocumentNumber = dto.DocumentNumber,
            FirstName      = dto.FirstName,
            LastName       = dto.LastName,
            BirthDate      = dto.BirthDate,
            PhoneNumber    = dto.PhoneNumber,
            Email          = dto.Email
        };

        return ToDto(await _repo.CreateAsync(entity));
    }

    // Actualización PARCIAL: solo pisa los campos no-null del DTO
    public async Task<PatientResponseDto?> UpdateAsync(int id, PatientUpdateDto dto)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity is null) return null;

        if (dto.FirstName   is not null) entity.FirstName   = dto.FirstName;
        if (dto.LastName    is not null) entity.LastName    = dto.LastName;
        if (dto.BirthDate   is not null) entity.BirthDate   = dto.BirthDate.Value;
        if (dto.PhoneNumber is not null) entity.PhoneNumber = dto.PhoneNumber;
        if (dto.Email       is not null) entity.Email       = dto.Email;

        return ToDto(await _repo.UpdateAsync(entity));
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var entity = await _repo.GetByIdAsync(id);
        if (entity is null) return false;
        await _repo.DeleteAsync(entity);
        return true;
    }

    public async Task<IEnumerable<PatientResponseDto>> GetCreatedAfterAsync(DateTime fromDate)
    {
        var list = await _repo.GetCreatedAfterAsync(fromDate);
        return list.Select(ToDto);
    }

    // ── Mapper manual (sin AutoMapper para reducir dependencias) ──
    private static PatientResponseDto ToDto(Patient p) => new()
    {
        PatientId      = p.PatientId,
        DocumentType   = p.DocumentType,
        DocumentNumber = p.DocumentNumber,
        FirstName      = p.FirstName,
        LastName       = p.LastName,
        BirthDate      = p.BirthDate,
        PhoneNumber    = p.PhoneNumber,
        Email          = p.Email,
        CreatedAt      = p.CreatedAt
    };
}
