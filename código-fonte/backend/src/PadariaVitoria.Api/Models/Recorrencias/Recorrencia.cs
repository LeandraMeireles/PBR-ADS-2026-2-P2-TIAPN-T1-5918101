namespace PadariaVitoria.Api.Models.Recorrencias;

public sealed class Recorrencia
{
    public int Id { get; set; }
    public string Cliente { get; set; } = string.Empty;
    public string TipoCliente { get; set; } = "escola";
    public string DataEntrega { get; set; } = string.Empty;
    public string HoraEntrega { get; set; } = string.Empty;
    public decimal Valor { get; set; }
    public List<string> Produtos { get; set; } = [];
    public StatusRecorrencia Status { get; set; } = StatusRecorrencia.Ativa;
}
