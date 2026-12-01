namespace PadariaVitoria.Api.DTOs.Balcao;

public sealed class PedidoBalcaoResponse
{
    public required int Id { get; init; }
    public required string Codigo { get; init; }
    public required string Cliente { get; init; }
    public required string DataEntrega { get; init; }
    public required string HoraEntrega { get; init; }
    public required string Tipo { get; init; }
    public required IReadOnlyList<ItemBalcaoResponse> Itens { get; init; }
    public required decimal Total { get; init; }
    public required decimal SinalPago { get; init; }
    public required decimal SaldoDevedor { get; init; }
    public required string Status { get; init; }
}

public sealed class ItemBalcaoResponse
{
    public required string Nome { get; init; }
    public required string Tipo { get; init; }
    public required decimal Preco { get; init; }
    public decimal? Peso { get; init; }
    public int Quantidade { get; init; } = 1;
    public required decimal Total { get; init; }
}
