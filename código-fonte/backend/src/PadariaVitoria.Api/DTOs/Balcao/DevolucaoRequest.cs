using System.ComponentModel.DataAnnotations;

namespace PadariaVitoria.Api.DTOs.Balcao;

public sealed class DevolucaoRequest
{
    [Required]
    public string? Sector { get; set; }

    [Required]
    public string? Reason { get; set; }
}
