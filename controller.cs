using Microsoft.AspNetCore.Mvc;
using PatientsAPI.Application.DTOs;
using PatientsAPI.Application.Services;

namespace PatientsAPI.WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class PatientsController : ControllerBase
{
    private readonly IPatientService _svc;

    public PatientsController(IPatientService svc) => _svc = svc;

    // ── GET /api/patients?page=1&pageSize=10&name=juan&documentNumber=123
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<PatientResponseDto>), 200)]
    public async Task<IActionResult> GetAll(
        [FromQuery] int     page           = 1,
        [FromQuery] int     pageSize       = 10,
        [FromQuery] string? name           = null,
        [FromQuery] string? documentNumber = null)
    {
        var result = await _svc.GetPagedAsync(page, pageSize, name, documentNumber);
        return Ok(result);
    }

    // ── GET /api/patients/{id}
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(PatientResponseDto), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetById(int id)
    {
        var dto = await _svc.GetByIdAsync(id);
        return dto is null ? NotFound() : Ok(dto);
    }

    // ── POST /api/patients
    [HttpPost]
    [ProducesResponseType(typeof(PatientResponseDto), 201)]
    [ProducesResponseType(400)]
    [ProducesResponseType(409)]
    public async Task<IActionResult> Create([FromBody] PatientCreateDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        try
        {
            var created = await _svc.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById),
                new { id = created.PatientId }, created);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    // ── PUT /api/patients/{id}  (actualización parcial)
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(PatientResponseDto), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Update(int id, [FromBody] PatientUpdateDto dto)
    {
        var updated = await _svc.UpdateAsync(id, dto);
        return updated is null ? NotFound() : Ok(updated);
    }

    // ── DELETE /api/patients/{id}
    [HttpDelete("{id:int}")]
    [ProducesResponseType(204)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _svc.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }

    // ── GET /api/patients/created-after?fromDate=2024-01-01
    // Endpoint adicional que expone el stored procedure
    [HttpGet("created-after")]
    [ProducesResponseType(typeof(IEnumerable<PatientResponseDto>), 200)]
    public async Task<IActionResult> CreatedAfter([FromQuery] DateTime fromDate)
    {
        var list = await _svc.GetCreatedAfterAsync(fromDate);
        return Ok(list);
    }
}
