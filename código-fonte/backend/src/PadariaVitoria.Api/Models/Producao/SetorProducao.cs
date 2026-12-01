namespace PadariaVitoria.Api.Models.Producao;

public sealed class SetorProducao
{
    public required string Setor { get; set; }
    public required string Itens { get; set; }
    public StatusProducao Status { get; set; } = StatusProducao.Pendente;
    public string? ObservacaoDevolucao { get; set; }
}
