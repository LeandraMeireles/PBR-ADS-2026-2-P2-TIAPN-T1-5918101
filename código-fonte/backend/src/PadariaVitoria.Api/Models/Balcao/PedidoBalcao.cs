namespace PadariaVitoria.Api.Models.Balcao;

public sealed class PedidoBalcao
{
    public int Id { get; set; }
    public string Codigo { get; set; } = string.Empty;
    public string Cliente { get; set; } = string.Empty;
    public string DataEntrega { get; set; } = string.Empty;
    public string HoraEntrega { get; set; } = string.Empty;
    public string Tipo { get; set; } = string.Empty;
    public List<ItemBalcao> Itens { get; set; } = [];
    public decimal SinalPago { get; set; }
    public StatusPedidoBalcao Status { get; set; } = StatusPedidoBalcao.AguardandoMontagem;
    public string? MotivoDevolucao { get; set; }
    public string? SetorDevolucao { get; set; }
    public string? DataLiquidacao { get; set; }
}
