using System.ComponentModel.DataAnnotations;

namespace PadariaVitoria.Api.DTOs.Recorrencias;

public sealed class SalvarRecorrenciaRequest
{
    [Required]
    public string? ClientName { get; set; }

    public string? TipoCliente { get; set; }

    [Required]
    public string? Date { get; set; }

    [Required]
    public string? Time { get; set; }

    public decimal? Valor { get; set; }

    public List<string> Products { get; set; } = [];
}
