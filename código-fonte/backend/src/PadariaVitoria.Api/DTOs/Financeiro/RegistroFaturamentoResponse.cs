namespace PadariaVitoria.Api.DTOs.Financeiro;

public sealed class RegistroFaturamentoResponse
{
    public required string EmpresaKey { get; init; }
    public required string Empresa { get; init; }
    public required string Data { get; init; }
    public required string Produto { get; init; }
    public required decimal Quantidade { get; init; }
    public required string Unidade { get; init; }
    public required decimal PrecoUnitario { get; init; }
    public required decimal Total { get; init; }
}
