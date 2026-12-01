namespace PadariaVitoria.Api.DTOs.Financeiro;

public sealed class PagamentoPixResponse
{
    public required int Id { get; init; }
    public required string CardId { get; init; }
    public required string CodigoPedido { get; init; }
    public required string Cliente { get; init; }
    public required bool Recorrente { get; init; }
    public required decimal ValorSinal { get; init; }
    public required decimal ValorTotal { get; init; }
    public required decimal SaldoRetirada { get; init; }
    public required string HoraEntrega { get; init; }
    public string DataEntrega { get; init; } = string.Empty;
    public required IReadOnlyList<string> Itens { get; init; }
    public required string Status { get; init; }
}
