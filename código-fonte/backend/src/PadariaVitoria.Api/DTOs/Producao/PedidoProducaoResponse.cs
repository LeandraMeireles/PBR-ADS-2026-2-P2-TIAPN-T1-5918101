namespace PadariaVitoria.Api.DTOs.Producao;

public sealed class PedidoProducaoResponse
{
    public required int PedidoId { get; init; }
    public required string Codigo { get; init; }
    public required string Cliente { get; init; }
    public string DataEntrega { get; init; } = string.Empty;
    public required string DiaEntrega { get; init; }
    public required string HoraEntrega { get; init; }
    public required bool Atrasado { get; init; }
    public required IReadOnlyList<SetorProducaoResponse> Setores { get; init; }
}

public sealed class SetorProducaoResponse
{
    public required string Setor { get; init; }
    public required string Itens { get; init; }
    public required string Status { get; init; }
    public string? ObservacaoDevolucao { get; init; }
}
