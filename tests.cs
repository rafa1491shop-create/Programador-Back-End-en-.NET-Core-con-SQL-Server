// PatientsAPI.Tests.csproj — referencias:
// <PackageReference Include="xunit"                    Version="2.6.1" />
// <PackageReference Include="xunit.runner.visualstudio" Version="2.5.3" />
// <PackageReference Include="Moq"                      Version="4.20.69" />
// <PackageReference Include="Microsoft.AspNetCore.Mvc.Testing" Version="8.0.0" />

using Microsoft.AspNetCore.Mvc;
using Moq;
using PatientsAPI.Application.DTOs;
using PatientsAPI.Application.Services;
using PatientsAPI.WebAPI.Controllers;

namespace PatientsAPI.Tests.Controllers;

public class PatientsControllerTests
{
    private readonly Mock<IPatientService> _svcMock = new();
    private readonly PatientsController   _ctrl;

    public PatientsControllerTests() =>
        _ctrl = new PatientsController(_svcMock.Object);

    // ── Test 1: GET /api/patients → 200 OK con paginación ─────
    [Fact]
    public async Task GetAll_ReturnsOk_WithPagedResult()
    {
        // Arrange
        var expected = new PagedResult<PatientResponseDto>
        {
            Data       = new[] { new PatientResponseDto { PatientId = 1, FirstName = "Juan" } },
            TotalItems = 1,
            Page       = 1,
            PageSize   = 10
        };
        _svcMock.Setup(s => s.GetPagedAsync(1, 10, null, null))
                .ReturnsAsync(expected);

        // Act
        var result = await _ctrl.GetAll();

        // Assert
        var ok = Assert.IsType<OkObjectResult>(result);
        var body = Assert.IsType<PagedResult<PatientResponseDto>>(ok.Value);
        Assert.Equal(1, body.TotalItems);
    }

    // ── Test 2: GET /api/patients/{id} → 200 OK cuando existe ─
    [Fact]
    public async Task GetById_ReturnsOk_WhenPatientExists()
    {
        var dto = new PatientResponseDto { PatientId = 5, FirstName = "Ana" };
        _svcMock.Setup(s => s.GetByIdAsync(5)).ReturnsAsync(dto);

        var result = await _ctrl.GetById(5);

        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(dto, ok.Value);
    }

    // ── Test 3: GET /api/patients/{id} → 404 cuando no existe ─
    [Fact]
    public async Task GetById_ReturnsNotFound_WhenPatientDoesNotExist()
    {
        _svcMock.Setup(s => s.GetByIdAsync(99)).ReturnsAsync((PatientResponseDto?)null);

        var result = await _ctrl.GetById(99);

        Assert.IsType<NotFoundResult>(result);
    }

    // ── Test 4: POST /api/patients → 201 Created ───────────────
    [Fact]
    public async Task Create_ReturnsCreated_WithValidData()
    {
        var createDto = new PatientCreateDto
        {
            DocumentType   = "CC",
            DocumentNumber = "111",
            FirstName      = "Luis",
            LastName       = "Díaz",
            BirthDate      = new DateOnly(1990, 1, 1)
        };
        var responseDto = new PatientResponseDto { PatientId = 10, FirstName = "Luis" };

        _svcMock.Setup(s => s.CreateAsync(createDto)).ReturnsAsync(responseDto);

        var result = await _ctrl.Create(createDto);

        var created = Assert.IsType<CreatedAtActionResult>(result);
        Assert.Equal(201, created.StatusCode);
    }

    // ── Test 5: POST /api/patients → 409 Conflict en duplicado ─
    [Fact]
    public async Task Create_ReturnsConflict_WhenDuplicateDocument()
    {
        var dto = new PatientCreateDto
        {
            DocumentType   = "CC",
            DocumentNumber = "123",
            FirstName      = "X",
            LastName       = "Y",
            BirthDate      = new DateOnly(2000, 1, 1)
        };

        _svcMock.Setup(s => s.CreateAsync(dto))
                .ThrowsAsync(new InvalidOperationException("Duplicado"));

        var result = await _ctrl.Create(dto);

        Assert.IsType<ConflictObjectResult>(result);
    }

    // ── Test 6: DELETE → 204 NoContent ────────────────────────
    [Fact]
    public async Task Delete_ReturnsNoContent_WhenExists()
    {
        _svcMock.Setup(s => s.DeleteAsync(3)).ReturnsAsync(true);

        var result = await _ctrl.Delete(3);

        Assert.IsType<NoContentResult>(result);
    }

    // ── Test 7: DELETE → 404 cuando no existe ─────────────────
    [Fact]
    public async Task Delete_ReturnsNotFound_WhenNotExists()
    {
        _svcMock.Setup(s => s.DeleteAsync(99)).ReturnsAsync(false);

        var result = await _ctrl.Delete(99);

        Assert.IsType<NotFoundResult>(result);
    }
}
