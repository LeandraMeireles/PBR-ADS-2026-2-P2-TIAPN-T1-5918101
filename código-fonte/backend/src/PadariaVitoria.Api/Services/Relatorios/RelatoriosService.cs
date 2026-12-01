using System.Globalization;
using PadariaVitoria.Api.Authorization;
using PadariaVitoria.Api.DTOs.Relatorios;
using PadariaVitoria.Api.Models.Balcao;
using PadariaVitoria.Api.Models.Financeiro;
using PadariaVitoria.Api.Repositories.Balcao;
using PadariaVitoria.Api.Repositories.Financeiro;
using PadariaVitoria.Api.Repositories.Producao;
using PadariaVitoria.Api.Repositories.Produtos;

namespace PadariaVitoria.Api.Services.Relatorios;

public interface IRelatoriosService
{
    RelatorioResponse GerarRelatorio(string? period, string? start, string? end);
    DashboardResponse ObterDashboard();
    IReadOnlyList<NotificacaoResponse> ObterNotificacoes(string perfil);
}

public sealed class RelatoriosService(
    IBalcaoRepository balcaoRepo,
    IProducaoRepository producaoRepo,
    IFinanceiroRepository financeiroRepo,
    IProdutoRepository produtoRepo) : IRelatoriosService
{
    public RelatorioResponse GerarRelatorio(string? period, string? start, string? end)
    {
        var (startDate, endDate) = ResolverJanela(period, start, end);
        var faturamento = financeiroRepo.ListarFaturamento()
            .Where(r => EstaNoPeriodoIso(r.Data, startDate, endDate))
            .ToList();

        var todosBalcao = balcaoRepo.Listar();
        var producaoAtiva = producaoRepo.Listar();
        var pixPendentes = financeiroRepo.ListarPix()
            .Where(p => p.Status == StatusPix.Pendente && !p.Recorrente)
            .ToList();

        var historico = new List<(DateTime SortDate, HistoricoPedidoRelatorioResponse Item, string CategoriaStatus)>();
        var codigosVistos = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var b in todosBalcao)
        {
            var dataRef = b.Status == StatusPedidoBalcao.Liquidado && !string.IsNullOrWhiteSpace(b.DataLiquidacao)
                ? ParseIsoDate(b.DataLiquidacao)
                : ParseBrDate(b.DataEntrega);

            if (!EstaNoPeriodo(dataRef, startDate, endDate))
            {
                continue;
            }

            codigosVistos.Add(b.Codigo);
            var total = b.Itens.Sum(i => i.Total);
            if (total <= 0 && b.SinalPago > 0) total = b.SinalPago;

            var statusTexto = b.Status switch
            {
                StatusPedidoBalcao.Liquidado => "Concluído",
                StatusPedidoBalcao.Devolvido => "Em produção",
                _ => "Aguard. retirada"
            };
            var cat = b.Status switch
            {
                StatusPedidoBalcao.Liquidado => "concluido",
                StatusPedidoBalcao.Devolvido => "producao",
                _ => "retirada"
            };

            var dataExibicao = b.Status == StatusPedidoBalcao.Liquidado && !string.IsNullOrWhiteSpace(b.DataLiquidacao)
                ? dataRef.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture)
                : b.DataEntrega;

            historico.Add((
                dataRef.Add(ParseTime(b.HoraEntrega)),
                new HistoricoPedidoRelatorioResponse
                {
                    Ped = b.Codigo,
                    Cli = b.Cliente,
                    Date = $"{dataExibicao} {b.HoraEntrega}".Trim(),
                    Status = statusTexto,
                    Total = Math.Round(total, 2)
                },
                cat
            ));
        }

        foreach (var p in producaoAtiva)
        {
            if (codigosVistos.Contains(p.Codigo)) continue;
            var dataRef = ParseBrDate(p.DataEntrega);
            if (!EstaNoPeriodo(dataRef, startDate, endDate)) continue;

            codigosVistos.Add(p.Codigo);
            var linhas = p.Setores.SelectMany(s => s.Itens.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries));
            var totalEstimado = PedidoItemHelper.CalcularValorItens(linhas, produtoRepo);
            if (totalEstimado <= 0 && p.SinalPago > 0) totalEstimado = p.SinalPago;

            historico.Add((
                dataRef.Add(ParseTime(p.HoraEntrega)),
                new HistoricoPedidoRelatorioResponse
                {
                    Ped = p.Codigo,
                    Cli = p.Cliente,
                    Date = $"{p.DataEntrega} {p.HoraEntrega}".Trim(),
                    Status = "Em produção",
                    Total = Math.Round(totalEstimado, 2)
                },
                "producao"
            ));
        }

        foreach (var pix in pixPendentes)
        {
            if (codigosVistos.Contains(pix.CodigoPedido)) continue;
            var dataRef = ParseBrDate(pix.DataEntrega);
            if (!EstaNoPeriodo(dataRef, startDate, endDate)) continue;

            codigosVistos.Add(pix.CodigoPedido);
            historico.Add((
                dataRef.Add(ParseTime(pix.HoraEntrega)),
                new HistoricoPedidoRelatorioResponse
                {
                    Ped = pix.CodigoPedido,
                    Cli = pix.Cliente,
                    Date = $"{pix.DataEntrega} {pix.HoraEntrega}".Trim(),
                    Status = "Em produção",
                    Total = Math.Round(pix.ValorTotal, 2)
                },
                "producao"
            ));
        }

        var revenue = faturamento.Sum(f => f.Total);
        var qtdLiquidados = historico.Count(h => h.CategoriaStatus == "concluido");
        var ticket = qtdLiquidados > 0 ? Math.Round(revenue / qtdLiquidados, 2) : 0m;
        var orders = historico.Count;
        var clients = historico.Select(h => h.Item.Cli).Distinct(StringComparer.OrdinalIgnoreCase).Count();

        var padariaVal = faturamento.Where(f => PedidoItemHelper.NormalizarSetor(f.Setor) == "padaria").Sum(f => f.Total);
        var confeitariaVal = faturamento.Where(f => PedidoItemHelper.NormalizarSetor(f.Setor) == "confeitaria").Sum(f => f.Total);
        var salgadosVal = faturamento.Where(f => PedidoItemHelper.NormalizarSetor(f.Setor) == "salgados").Sum(f => f.Total);
        var maxSetor = Math.Max(1m, Math.Max(padariaVal, Math.Max(confeitariaVal, salgadosVal)));

        var totalStatus = Math.Max(1, historico.Count);
        var retiradaPct = (int)Math.Round(historico.Count(h => h.CategoriaStatus == "retirada") * 100.0 / totalStatus);
        var producaoPct = (int)Math.Round(historico.Count(h => h.CategoriaStatus == "producao") * 100.0 / totalStatus);
        var concluidoPct = historico.Count == 0 ? 0 : Math.Max(0, 100 - retiradaPct - producaoPct);

        return new RelatorioResponse
        {
            Revenue = Math.Round(revenue, 2),
            Ticket = ticket,
            Orders = orders,
            Clients = clients,
            Bars = new SetorBarsResponse
            {
                Padaria = padariaVal > 0 ? Math.Max(8, (int)Math.Round(padariaVal * 100m / maxSetor)) : 0,
                Confeitaria = confeitariaVal > 0 ? Math.Max(8, (int)Math.Round(confeitariaVal * 100m / maxSetor)) : 0,
                Salgados = salgadosVal > 0 ? Math.Max(8, (int)Math.Round(salgadosVal * 100m / maxSetor)) : 0,
                PadariaValor = Math.Round(padariaVal, 2),
                ConfeitariaValor = Math.Round(confeitariaVal, 2),
                SalgadosValor = Math.Round(salgadosVal, 2)
            },
            Donut = new StatusDonutResponse
            {
                Retirada = retiradaPct,
                Producao = producaoPct,
                Concluido = concluidoPct
            },
            History = historico
                .OrderByDescending(h => h.SortDate)
                .Select(h => h.Item)
                .ToList()
        };
    }

    public DashboardResponse ObterDashboard()
    {
        var hoje = DateTime.Today;
        var hojeIso = hoje.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var hojeBr = hoje.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture);
        var inicioMes = new DateTime(hoje.Year, hoje.Month, 1);

        var faturamento = financeiroRepo.ListarFaturamento();
        var fatHoje = faturamento.Where(f => f.Data == hojeIso).Sum(f => f.Total);
        var fatMes = faturamento.Where(f => ParseIsoDate(f.Data) >= inicioMes && ParseIsoDate(f.Data) <= hoje).Sum(f => f.Total);

        var producaoAtiva = producaoRepo.Listar();
        var todosBalcao = balcaoRepo.Listar();
        var aguardandoRetirada = todosBalcao.Where(b => b.Status == StatusPedidoBalcao.AguardandoMontagem).ToList();
        var pixPendentes = financeiroRepo.ListarPix().Where(p => p.Status == StatusPix.Pendente && !p.Recorrente).ToList();

        var pedidosHoje = producaoAtiva.Count(p => p.DataEntrega == hojeBr)
                          + aguardandoRetirada.Count(b => b.DataEntrega == hojeBr)
                          + pixPendentes.Count(p => p.DataEntrega == hojeBr);

        var ultimos7 = Enumerable.Range(0, 7)
            .Select(offset => hoje.AddDays(-6 + offset))
            .Select(dia =>
            {
                var iso = dia.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
                return new FaturamentoDiaResponse
                {
                    Label = dia.ToString("dd/MM", CultureInfo.InvariantCulture),
                    Valor = Math.Round(faturamento.Where(f => f.Data == iso).Sum(f => f.Total), 2)
                };
            })
            .ToList();

        var fatMesRegistros = faturamento.Where(f => ParseIsoDate(f.Data) >= inicioMes).ToList();
        var padVal = fatMesRegistros.Where(f => PedidoItemHelper.NormalizarSetor(f.Setor) == "padaria").Sum(f => f.Total);
        var confVal = fatMesRegistros.Where(f => PedidoItemHelper.NormalizarSetor(f.Setor) == "confeitaria").Sum(f => f.Total);
        var salgVal = fatMesRegistros.Where(f => PedidoItemHelper.NormalizarSetor(f.Setor) == "salgados").Sum(f => f.Total);
        var maxSetor = Math.Max(1m, Math.Max(padVal, Math.Max(confVal, salgVal)));

        var proximos = new List<(DateTime Sort, ProximoPedidoDashboardResponse Item)>();

        foreach (var p in producaoAtiva)
        {
            var linhas = p.Setores.SelectMany(s => s.Itens.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries));
            var val = PedidoItemHelper.CalcularValorItens(linhas, produtoRepo);
            proximos.Add((
                ParseBrDate(p.DataEntrega).Add(ParseTime(p.HoraEntrega)),
                new ProximoPedidoDashboardResponse
                {
                    Codigo = p.Codigo,
                    Cliente = p.Cliente,
                    DataEntrega = p.DataEntrega,
                    HoraEntrega = p.HoraEntrega,
                    Valor = val > 0 ? val : p.SinalPago,
                    StatusLabel = "Em produção",
                    StatusClass = "status-blue"
                }
            ));
        }

        foreach (var b in aguardandoRetirada)
        {
            proximos.Add((
                ParseBrDate(b.DataEntrega).Add(ParseTime(b.HoraEntrega)),
                new ProximoPedidoDashboardResponse
                {
                    Codigo = b.Codigo,
                    Cliente = b.Cliente,
                    DataEntrega = b.DataEntrega,
                    HoraEntrega = b.HoraEntrega,
                    Valor = b.Itens.Sum(i => i.Total),
                    StatusLabel = "Aguard. retirada",
                    StatusClass = "status-green"
                }
            ));
        }

        foreach (var pix in pixPendentes)
        {
            proximos.Add((
                ParseBrDate(pix.DataEntrega).Add(ParseTime(pix.HoraEntrega)),
                new ProximoPedidoDashboardResponse
                {
                    Codigo = pix.CodigoPedido,
                    Cliente = pix.Cliente,
                    DataEntrega = pix.DataEntrega,
                    HoraEntrega = pix.HoraEntrega,
                    Valor = pix.ValorTotal,
                    StatusLabel = "Aguard. PIX",
                    StatusClass = "status-yellow"
                }
            ));
        }

        return new DashboardResponse
        {
            FaturamentoHoje = Math.Round(fatHoje, 2),
            FaturamentoMes = Math.Round(fatMes, 2),
            PedidosHoje = pedidosHoje,
            EmProducao = producaoAtiva.Count,
            AguardandoPix = pixPendentes.Count,
            AguardandoRetirada = aguardandoRetirada.Count,
            FaturamentoUltimos7Dias = ultimos7,
            ItensPorSetor = new SetorBarsResponse
            {
                Padaria = padVal > 0 ? Math.Max(8, (int)Math.Round(padVal * 100m / maxSetor)) : 0,
                Confeitaria = confVal > 0 ? Math.Max(8, (int)Math.Round(confVal * 100m / maxSetor)) : 0,
                Salgados = salgVal > 0 ? Math.Max(8, (int)Math.Round(salgVal * 100m / maxSetor)) : 0,
                PadariaValor = Math.Round(padVal, 2),
                ConfeitariaValor = Math.Round(confVal, 2),
                SalgadosValor = Math.Round(salgVal, 2)
            },
            ProximosPedidos = proximos
                .OrderBy(x => x.Sort)
                .Take(6)
                .Select(x => x.Item)
                .ToList()
        };
    }

    public IReadOnlyList<NotificacaoResponse> ObterNotificacoes(string perfil)
    {
        var lista = new List<NotificacaoResponse>();

        if (string.Equals(perfil, Perfis.Gerencia, StringComparison.OrdinalIgnoreCase))
        {
            var pixCount = financeiroRepo.ListarPix().Count(p => p.Status == StatusPix.Pendente && !p.Recorrente);
            if (pixCount > 0)
            {
                lista.Add(new NotificacaoResponse
                {
                    Id = 1,
                    Type = "pix",
                    Text = $"{pixCount} comprovante(s) PIX aguardando aprovação",
                    StatusColor = "warning",
                    TargetUrl = "financeiro.html"
                });
            }
        }

        if (string.Equals(perfil, Perfis.Gerencia, StringComparison.OrdinalIgnoreCase) ||
            string.Equals(perfil, Perfis.Balcao, StringComparison.OrdinalIgnoreCase))
        {
            var balcaoCount = balcaoRepo.Listar().Count(b => b.Status == StatusPedidoBalcao.AguardandoMontagem);
            if (balcaoCount > 0)
            {
                lista.Add(new NotificacaoResponse
                {
                    Id = 2,
                    Type = "entrega",
                    Text = $"{balcaoCount} pedido(s) prontos p/ entrega",
                    StatusColor = "success",
                    TargetUrl = "balcao.html"
                });
            }
        }

        return lista;
    }

    private static (DateTime? Start, DateTime? End) ResolverJanela(string? period, string? start, string? end)
    {
        var hoje = DateTime.Today;
        return (period ?? "all").Trim().ToLowerInvariant() switch
        {
            "today" => (hoje, hoje),
            "7days" => (hoje.AddDays(-6), hoje),
            "30days" => (hoje.AddDays(-29), hoje),
            "month" => (new DateTime(hoje.Year, hoje.Month, 1), hoje),
            "custom" => (
                DateTime.TryParseExact(start, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var s) ? s.Date : null,
                DateTime.TryParseExact(end, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var e) ? e.Date : null
            ),
            _ => (null, null)
        };
    }

    private static bool EstaNoPeriodoIso(string dataIso, DateTime? start, DateTime? end)
    {
        if (start is null && end is null) return true;
        var dt = ParseIsoDate(dataIso);
        return EstaNoPeriodo(dt, start, end);
    }

    private static bool EstaNoPeriodo(DateTime dt, DateTime? start, DateTime? end)
    {
        if (start.HasValue && dt.Date < start.Value.Date) return false;
        if (end.HasValue && dt.Date > end.Value.Date) return false;
        return true;
    }

    private static DateTime ParseIsoDate(string? dataIso)
        => DateTime.TryParseExact(dataIso?.Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var d)
            ? d.Date
            : DateTime.Today;

    private static DateTime ParseBrDate(string? dataBr)
        => DateTime.TryParseExact(dataBr?.Trim(), "dd/MM/yyyy", CultureInfo.InvariantCulture, DateTimeStyles.None, out var d)
            ? d.Date
            : DateTime.Today;

    private static TimeSpan ParseTime(string? hora)
        => TimeSpan.TryParse(hora?.Trim(), CultureInfo.InvariantCulture, out var t)
            ? t
            : TimeSpan.Zero;
}
