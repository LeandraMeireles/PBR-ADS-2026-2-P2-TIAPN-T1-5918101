using System.ComponentModel.DataAnnotations;

namespace PadariaVitoria.Api.DTOs.Produtos;

public sealed class SalvarProdutoRequest
{
    [Required]
    public string? Codigo { get; set; }

    [Required]
    public string? Nome { get; set; }

    [Range(0.01, double.MaxValue)]
    public decimal Preco { get; set; }

    public string? Unidade { get; set; }

    public string? Setor { get; set; }

    public string? Img { get; set; }
}
