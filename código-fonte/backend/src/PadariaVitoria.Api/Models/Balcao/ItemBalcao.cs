namespace PadariaVitoria.Api.Models.Balcao;

public sealed class ItemBalcao
{
    public required string Nome { get; set; }
    public required string Tipo { get; set; }
    public decimal Preco { get; set; }
    public decimal? Peso { get; set; }
    public int Quantidade { get; set; } = 1;
    public decimal Total { get; set; }
}
