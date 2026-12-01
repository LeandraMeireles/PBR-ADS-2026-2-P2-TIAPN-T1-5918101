namespace PadariaVitoria.Api.DTOs.Balcao;

public sealed class LiquidarRequest
{
    public decimal TotalAmount { get; set; }
    public List<ItemBalcaoLiquidacaoRequest>? Itens { get; set; }
}

public sealed class ItemBalcaoLiquidacaoRequest
{
    public string Nome { get; set; } = string.Empty;
    public string Tipo { get; set; } = "unit";
    public decimal Preco { get; set; }
    public decimal? Peso { get; set; }
    public int Quantidade { get; set; } = 1;
    public decimal Total { get; set; }
}
