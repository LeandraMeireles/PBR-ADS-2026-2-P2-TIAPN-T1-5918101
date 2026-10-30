namespace PadariaVitoria.Api.Models.Producao;

public sealed class PedidoProducao
{
    public int PedidoId { get; set; }
    public string Codigo { get; set; } = string.Empty;
    public string Cliente { get; set; } = string.Empty;
    public string DiaEntrega { get; set; } = string.Empty;
    public string HoraEntrega { get; set; } = string.Empty;
    public bool Atrasado { get; set; }
    public List<SetorProducao> Setores { get; set; } = [];
}
