using Microsoft.EntityFrameworkCore;
using PatientsAPI.Domain.Entities;

namespace PatientsAPI.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Patient> Patients => Set<Patient>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<Patient>(e =>
        {
            e.HasKey(p => p.PatientId);

            e.Property(p => p.DocumentType)
             .HasMaxLength(10)
             .IsRequired();

            e.Property(p => p.DocumentNumber)
             .HasMaxLength(20)
             .IsRequired();

            e.Property(p => p.FirstName).HasMaxLength(80).IsRequired();
            e.Property(p => p.LastName).HasMaxLength(80).IsRequired();
            e.Property(p => p.PhoneNumber).HasMaxLength(20);
            e.Property(p => p.Email).HasMaxLength(120);

            e.Property(p => p.CreatedAt)
             .HasDefaultValueSql("GETUTCDATE()");

            // Índice único compuesto
            e.HasIndex(p => new { p.DocumentType, p.DocumentNumber })
             .IsUnique()
             .HasDatabaseName("UQ_Patients_Document");
        });
    }
}
