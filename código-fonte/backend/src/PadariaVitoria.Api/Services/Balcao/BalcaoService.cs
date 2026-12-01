using System.Globalization;
using PadariaVitoria.Api.Data;
using PadariaVitoria.Api.DTOs.Balcao;
using PadariaVitoria.Api.Models.Balcao;
using PadariaVitoria.Api.Models.Financeiro;
using PadariaVitoria.Api.Models.Producao;
using PadariaVitoria.Api.Repositories.Balcao;
using PadariaVitoria.Api.Repositories.Financeiro;
using PadariaVitoria.Api.Repositories.Producao;
using PadariaVitoria.Api.Repositories.Produtos;

namespace PadariaVitoria.Api.Services.Balcao;

public sealed class BalcaoService(
    IBalcaoRepository repositorio,
    IProducaoRepository producaoRepositorio,
    IProdutoRepository produtoRepositorio,
    IFinanceiroRepository financeiroRepositorio) : IBalcaoService
{
    // A fila de expedição mostra apenas pedidos aguardando montagem, ordenados por data e horário.
    public IReadOnlyList<PedidoBalcaoResponse> Listar()
        => repositorio.Listar()
            .Where(p => p.Status == StatusPedidoBalcao.AguardandoMontagem)
            .OrderBy(p => ParseEntrega(p.DataEntrega, p.HoraEntrega))
            .ThenBy(p => p.Id)
            .Select(Mapear)
            .ToList();

    public PedidoBalcaoResponse? Devolver(int pedidoId, string setor, string motivo)
    {
        var pedido = repositorio.ObterPorId(pedidoId);
        if (pedido is null)
        {
            return null;
        }

        var setorNormalizado = PedidoItemHelper.NormalizarSetor(setor);

        pedido.Status = StatusPedidoBalcao.Devolvido;
        pedido.SetorDevolucao = setorNormalizado;
        pedido.MotivoDevolucao = motivo;
        repositorio.Atualizar(pedido);

        EnviarDevolucaoParaProducao(pedido, setorNormalizado, motivo);

        return Mapear(pedido);
    }

    public PedidoBalcaoResponse? Liquidar(int pedidoId, LiquidarRequest request)
    {
        var pedido = repositorio.ObterPorId(pedidoId);
        if (pedido is null)
        {
            return null;
        }

        if (request.Itens is { Count: > 0 })
        {
            pedido.Itens = request.Itens.Select(i => new ItemBalcao
            {
                Nome = i.Nome.Trim(),
                Tipo = i.Tipo,
                Preco = i.Preco,
                Peso = i.Peso,
                Quantidade = Math.Max(1, i.Quantidade),
                Total = i.Total
            }).ToList();
        }

        var dataHoje = DateTime.Today.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        pedido.Status = StatusPedidoBalcao.Liquidado;
        pedido.DataLiquidacao = dataHoje;
        repositorio.Atualizar(pedido);

        RegistrarFaturamento(pedido, request.TotalAmount, dataHoje);

        return Mapear(pedido);
    }

    private void EnviarDevolucaoParaProducao(PedidoBalcao pedido, string setorNormalizado, string motivo)
    {
        var prod = producaoRepositorio.ObterPorId(pedido.Id) ?? new PedidoProducao
        {
            PedidoId = pedido.Id,
            Codigo = pedido.Codigo,
            Cliente = pedido.Cliente,
            DataEntrega = pedido.DataEntrega,
            DiaEntrega = SqliteDatabase.DiaSemanaFromBrDate(pedido.DataEntrega),
            HoraEntrega = pedido.HoraEntrega,
            Tipo = pedido.Tipo,
            SinalPago = pedido.SinalPago
        };

        prod.Ativo = true;
        prod.Atrasado = true;

        var setorAlvo = prod.Setores.FirstOrDefault(s =>
            string.Equals(s.Setor, setorNormalizado, StringComparison.OrdinalIgnoreCase));

        if (setorAlvo is not null)
        {
            setorAlvo.Status = StatusProducao.Pendente;
            setorAlvo.Itens = motivo;
            setorAlvo.ObservacaoDevolucao = motivo;
        }
        else
        {
            prod.Setores.Add(new SetorProducao
            {
                Setor = setorNormalizado,
                Itens = motivo,
                Status = StatusProducao.Pendente,
                ObservacaoDevolucao = motivo
            });
        }

        producaoRepositorio.Salvar(prod);
    }

    private void RegistrarFaturamento(PedidoBalcao pedido, decimal totalAmount, string dataIso)
    {
        var (empresaKey, empresaNome) = PedidoItemHelper.ResolverCategoriaFaturamento(pedido.Tipo, pedido.Cliente);
        var registros = new List<RegistroFaturamento>();

        foreach (var item in pedido.Itens)
        {
            var ehPeso = string.Equals(item.Tipo, "weight", StringComparison.OrdinalIgnoreCase);
            var qtd = ehPeso ? (item.Peso ?? 0m) : item.Quantidade;
            var totalItem = item.Total > 0 ? item.Total : (ehPeso ? item.Preco * qtd : item.Preco * item.Quantidade);
            if (totalItem <= 0) continue;

            var setorProd = produtoRepositorio.ObterPorNome(item.Nome)?.Setor ?? "Padaria";

            registros.Add(new RegistroFaturamento
            {
                EmpresaKey = empresaKey,
                Empresa = empresaNome,
                Data = dataIso,
                Produto = item.Nome,
                Quantidade = qtd > 0 ? qtd : 1m,
                Unidade = ehPeso ? "kg" : "un",
                PrecoUnitario = item.Preco,
                Total = Math.Round(totalItem, 2),
                Setor = setorProd
            });
        }

        if (registros.Count == 0 && totalAmount > 0)
        {
            registros.Add(new RegistroFaturamento
            {
                EmpresaKey = empresaKey,
                Empresa = empresaNome,
                Data = dataIso,
                Produto = pedido.Codigo,
                Quantidade = 1m,
                Unidade = "un",
                PrecoUnitario = totalAmount,
                Total = totalAmount,
                Setor = "Padaria"
            });
        }

        if (registros.Count > 0)
        {
            financeiroRepositorio.AdicionarFaturamento(registros);
        }
    }

    private static DateTime ParseEntrega(string dataBr, string hora)
    {
        var data = DateTime.TryParseExact(dataBr?.Trim(), "dd/MM/yyyy", CultureInfo.InvariantCulture, DateTimeStyles.None, out var d)
            ? d
            : DateTime.MaxValue.Date;

        var time = TimeSpan.TryParse(hora?.Trim(), CultureInfo.InvariantCulture, out var t)
            ? t
            : TimeSpan.Zero;

        return data == DateTime.MaxValue.Date ? DateTime.MaxValue : data.Add(time);
    }

    private static PedidoBalcaoResponse Mapear(PedidoBalcao pedido)
    {
        var total = pedido.Itens.Sum(i => i.Total);

        return new PedidoBalcaoResponse
        {
            Id = pedido.Id,
            Codigo = pedido.Codigo,
            Cliente = pedido.Cliente,
            DataEntrega = pedido.DataEntrega,
            HoraEntrega = pedido.HoraEntrega,
            Tipo = pedido.Tipo,
            Itens = pedido.Itens.Select(i => new ItemBalcaoResponse
            {
                Nome = i.Nome,
                Tipo = i.Tipo,
                Preco = i.Preco,
                Peso = i.Peso,
                Quantidade = Math.Max(1, i.Quantidade),
                Total = i.Total
            }).ToList(),
            Total = total,
            SinalPago = pedido.SinalPago,
            SaldoDevedor = Math.Max(0m, total - pedido.SinalPago),
            Status = pedido.Status switch
            {
                StatusPedidoBalcao.Devolvido => "devolvido",
                StatusPedidoBalcao.Liquidado => "liquidado",
                _ => "aguardando"
            }
        };
    }
}
