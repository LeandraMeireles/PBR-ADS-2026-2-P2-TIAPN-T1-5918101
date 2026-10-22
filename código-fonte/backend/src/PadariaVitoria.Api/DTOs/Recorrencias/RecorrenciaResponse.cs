namespace PadariaVitoria.Api.DTOs.Recorrencias;

public sealed class RecorrenciaResponse
{
    public required int Id { get; init; }
    public required string Cliente { get; init; }
    public required string TipoCliente { get; init; }
    public required string DataEntrega { get; init; }
    public required string HoraEntrega { get; init; }
    public required decimal Valor { get; init; }
    public required IReadOnlyList<string> Produtos { get; init; }
    public required string Status { get; init; }
    public required bool Ativo { get; init; }
}
