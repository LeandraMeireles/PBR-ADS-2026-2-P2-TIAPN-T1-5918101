namespace PadariaVitoria.Api.Models.Financeiro;

public sealed class PagamentoPix
{
    public int Id { get; set; }
    public string CardId { get; set; } = string.Empty;
    public string CodigoPedido { get; set; } = string.Empty;
    public string Cliente { get; set; } = string.Empty;
    public bool Recorrente { get; set; }
    public decimal ValorSinal { get; set; }
    public decimal ValorTotal { get; set; }
    public decimal SaldoRetirada { get; set; }
    public string HoraEntrega { get; set; } = string.Empty;
    public string DataEntrega { get; set; } = string.Empty;
    public List<string> Itens { get; set; } = [];
    public StatusPix Status { get; set; } = StatusPix.Pendente;
}
