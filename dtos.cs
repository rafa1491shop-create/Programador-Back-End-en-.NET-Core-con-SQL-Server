// ── PatientCreateDto.cs ─────────────────────────────────────
namespace PatientsAPI.Application.DTOs;

using System.ComponentModel.DataAnnotations;

public class PatientCreateDto
{
    [Required, MaxLength(10)]
    public string DocumentType   { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string DocumentNumber { get; set; } = string.Empty;

    [Required, MaxLength(80)]
    public string FirstName      { get; set; } = string.Empty;

    [Required, MaxLength(80)]
    public string LastName       { get; set; } = string.Empty;

    [Required]
    public DateOnly BirthDate    { get; set; }

    [MaxLength(20)]
    public string? PhoneNumber   { get; set; }

    [MaxLength(120), EmailAddress]
    public string? Email         { get; set; }
}

// ── PatientUpdateDto.cs ─────────────────────────────────────
// Actualización PARCIAL: todos los campos son opcionales.
// Solo se actualizan los que vengan no-null en el body.
namespace PatientsAPI.Application.DTOs;

public class PatientUpdateDto
{
    public string?  FirstName    { get; set; }
    public string?  LastName     { get; set; }
    public DateOnly? BirthDate   { get; set; }
    public string?  PhoneNumber  { get; set; }
    public string?  Email        { get; set; }
    // DocumentType / DocumentNumber NO se permiten cambiar para evitar
    // romper la restricción de unicidad involuntariamente.
}

// ── PatientResponseDto.cs ────────────────────────────────────
namespace PatientsAPI.Application.DTOs;

public class PatientResponseDto
{
    public int      PatientId      { get; set; }
    public string   DocumentType   { get; set; } = string.Empty;
    public string   DocumentNumber { get; set; } = string.Empty;
    public string   FirstName      { get; set; } = string.Empty;
    public string   LastName       { get; set; } = string.Empty;
    public DateOnly BirthDate      { get; set; }
    public string?  PhoneNumber    { get; set; }
    public string?  Email          { get; set; }
    public DateTime CreatedAt      { get; set; }
}

// ── PagedResult.cs ───────────────────────────────────────────
namespace PatientsAPI.Application.DTOs;

public class PagedResult<T>
{
    public IEnumerable<T> Data      { get; set; } = Enumerable.Empty<T>();
    public int            TotalItems{ get; set; }
    public int            Page      { get; set; }
    public int            PageSize  { get; set; }
    public int            TotalPages => (int)Math.Ceiling((double)TotalItems / PageSize);
}
