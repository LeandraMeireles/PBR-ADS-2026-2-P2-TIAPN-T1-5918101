namespace PadariaVitoria.Api.DTOs.Relatorios;

public sealed class RelatorioResponse
{
    public required decimal Revenue { get; init; }
    public required decimal Ticket { get; init; }
    public required int Orders { get; init; }
    public required int Clients { get; init; }
    public required SetorBarsResponse Bars { get; init; }
    public required StatusDonutResponse Donut { get; init; }
    public required IReadOnlyList<HistoricoPedidoRelatorioResponse> History { get; init; }
}

public sealed class SetorBarsResponse
{
    public required int Padaria { get; init; }
    public required int Confeitaria { get; init; }
    public required int Salgados { get; init; }
    public required decimal PadariaValor { get; init; }
    public required decimal ConfeitariaValor { get; init; }
    public required decimal SalgadosValor { get; init; }
}

public sealed class StatusDonutResponse
{
    public required int Retirada { get; init; }
    public required int Producao { get; init; }
    public required int Concluido { get; init; }
}

public sealed class HistoricoPedidoRelatorioResponse
{
    public required string Ped { get; init; }
    public required string Cli { get; init; }
    public required string Date { get; init; }
    public required string Status { get; init; }
    public required decimal Total { get; init; }
}

public sealed class DashboardResponse
{
    public required decimal FaturamentoHoje { get; init; }
    public required decimal FaturamentoMes { get; init; }
    public required int PedidosHoje { get; init; }
    public required int EmProducao { get; init; }
    public required int AguardandoPix { get; init; }
    public required int AguardandoRetirada { get; init; }
    public required IReadOnlyList<FaturamentoDiaResponse> FaturamentoUltimos7Dias { get; init; }
    public required SetorBarsResponse ItensPorSetor { get; init; }
    public required IReadOnlyList<ProximoPedidoDashboardResponse> ProximosPedidos { get; init; }
}

public sealed class FaturamentoDiaResponse
{
    public required string Label { get; init; }
    public required decimal Valor { get; init; }
}

public sealed class ProximoPedidoDashboardResponse
{
    public required string Codigo { get; init; }
    public required string Cliente { get; init; }
    public required string DataEntrega { get; init; }
    public required string HoraEntrega { get; init; }
    public required decimal Valor { get; init; }
    public required string StatusLabel { get; init; }
    public required string StatusClass { get; init; }
}

public sealed class NotificacaoResponse
{
    public required int Id { get; init; }
    public required string Type { get; init; }
    public required string Text { get; init; }
    public required string StatusColor { get; init; }
    public required string TargetUrl { get; init; }
}
