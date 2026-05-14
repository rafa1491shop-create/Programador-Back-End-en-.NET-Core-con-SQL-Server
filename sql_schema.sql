-- ============================================================
-- 1. Crear base de datos
-- ============================================================
CREATE DATABASE PatientsDB;
GO

USE PatientsDB;
GO

-- ============================================================
-- 2. Tabla Patients
-- ============================================================
CREATE TABLE Patients (
    PatientId      INT            IDENTITY(1,1)  PRIMARY KEY,
    DocumentType   NVARCHAR(10)   NOT NULL,
    DocumentNumber NVARCHAR(20)   NOT NULL,
    FirstName      NVARCHAR(80)   NOT NULL,
    LastName       NVARCHAR(80)   NOT NULL,
    BirthDate      DATE           NOT NULL,
    PhoneNumber    NVARCHAR(20)   NULL,
    Email          NVARCHAR(120)  NULL,
    CreatedAt      DATETIME2      NOT NULL DEFAULT GETUTCDATE(),

    -- Restricción de unicidad sobre (DocumentType, DocumentNumber)
    CONSTRAINT UQ_Patients_Document UNIQUE (DocumentType, DocumentNumber)
);
GO

-- ============================================================
-- 3. Stored Procedure: pacientes creados después de una fecha
-- ============================================================
CREATE PROCEDURE sp_GetPatientsCreatedAfter
    @FromDate DATETIME2
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        PatientId,
        DocumentType,
        DocumentNumber,
        FirstName,
        LastName,
        BirthDate,
        PhoneNumber,
        Email,
        CreatedAt
    FROM Patients
    WHERE CreatedAt > @FromDate
    ORDER BY CreatedAt DESC;
END;
GO

-- ============================================================
-- 4. Datos de prueba (opcional)
-- ============================================================
INSERT INTO Patients (DocumentType, DocumentNumber, FirstName, LastName, BirthDate, PhoneNumber, Email)
VALUES
    ('CC',  '123456789',  'Juan',   'Pérez',    '1990-05-15', '3001234567', 'juan.perez@email.com'),
    ('CC',  '987654321',  'María',  'González', '1985-11-20', '3109876543', 'maria.g@email.com'),
    ('TI',  '111222333',  'Carlos', 'López',    '2000-03-10', NULL,         NULL),
    ('CE',  '444555666',  'Ana',    'Martínez', '1978-07-25', '3204445556', 'ana.m@email.com'),
    ('PAS', 'AB123456',   'Luis',   'Rodríguez','1995-09-01', '3015551234', 'luis.r@email.com');
GO
