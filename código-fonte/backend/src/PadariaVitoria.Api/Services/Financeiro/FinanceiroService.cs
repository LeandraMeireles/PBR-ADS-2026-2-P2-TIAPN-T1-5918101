using System.Globalization;
using System.Text;
using PadariaVitoria.Api.Data;
using PadariaVitoria.Api.DTOs.Financeiro;
using PadariaVitoria.Api.Models.Financeiro;
using PadariaVitoria.Api.Models.Producao;
using PadariaVitoria.Api.Repositories.Financeiro;
using PadariaVitoria.Api.Repositories.Producao;
using PadariaVitoria.Api.Repositories.Produtos;

namespace PadariaVitoria.Api.Services.Financeiro;

public sealed class FinanceiroService(
    IFinanceiroRepository repositorio,
    IProducaoRepository producaoRepositorio,
    IProdutoRepository produtoRepositorio) : IFinanceiroService
{
    public IReadOnlyList<PagamentoPixResponse> ListarPixPendentes()
        => repositorio.ListarPix()
            .Where(p => p.Status == StatusPix.Pendente && !p.Recorrente)
            .Select(Mapear)
            .ToList();

    public PagamentoPixResponse? DecidirPix(string cardId, string decisao)
    {
        var pagamento = repositorio.ObterPix(cardId);
        if (pagamento is null || pagamento.Recorrente)
        {
            return null;
        }

        var acao = decisao.Trim().ToLowerInvariant();
        pagamento.Status = acao switch
        {
            "approve" => StatusPix.Aprovado,
            "reject" => StatusPix.Rejeitado,
            _ => pagamento.Status
        };

        repositorio.AtualizarPix(pagamento);

        // Ao aprovar o sinal PIX, libera automaticamente o pedido avulso para a fila de Produção.
        if (acao == "approve")
        {
            EnviarParaProducao(pagamento);
        }

        return Mapear(pagamento);
    }

    private void EnviarParaProducao(PagamentoPix pagamento)
    {
        var existente = producaoRepositorio.ObterPorId(pagamento.Id);
        if (existente is not null)
        {
            return;
        }

        var dataEntrega = string.IsNullOrWhiteSpace(pagamento.DataEntrega)
            ? DateTime.Today.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture)
            : pagamento.DataEntrega;

        var pedidoProducao = new PedidoProducao
        {
            PedidoId = pagamento.Id,
            Codigo = pagamento.CodigoPedido,
            Cliente = pagamento.Cliente,
            DataEntrega = dataEntrega,
            DiaEntrega = SqliteDatabase.DiaSemanaFromBrDate(dataEntrega),
            HoraEntrega = pagamento.HoraEntrega,
            Atrasado = false,
            Tipo = "Avulso",
            SinalPago = pagamento.ValorSinal,
            Ativo = true,
            Setores = PedidoItemHelper.AgruparPorSetor(pagamento.Itens, produtoRepositorio)
        };

        producaoRepositorio.Salvar(pedidoProducao);
    }

    public IReadOnlyList<RegistroFaturamentoResponse> ListarFaturamento(string? empresas)
        => FiltrarFaturamento(empresas).Select(Mapear).ToList();

    public byte[] GerarCsvFaturamento(string? empresas)
    {
        var registros = FiltrarFaturamento(empresas).Select(Mapear).ToList();

        var sb = new StringBuilder();
        sb.Append('\uFEFF'); // BOM para o Excel reconhecer UTF-8
        sb.Append("Empresa / Categoria;Data;Produto;Quantidade;Unidade;Preco Unitario;Total\r\n");

        foreach (var r in registros)
        {
            sb.Append($"{r.Empresa};{r.Data};{r.Produto};{r.Quantidade.ToString("0.###", CultureInfo.InvariantCulture).Replace('.', ',')};{r.Unidade};{Moeda(r.PrecoUnitario)};{Moeda(r.Total)}\r\n");
        }

        return Encoding.UTF8.GetBytes(sb.ToString());
    }

    private IReadOnlyList<RegistroFaturamento> FiltrarFaturamento(string? empresas)
    {
        var chaves = (empresas ?? string.Empty)
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(c => c.ToLowerInvariant())
            .ToHashSet();

        var registros = repositorio.ListarFaturamento();

        if (chaves.Count == 0 || chaves.Contains("todas"))
        {
            return registros;
        }

        return registros.Where(r => chaves.Contains(r.EmpresaKey.ToLowerInvariant())).ToList();
    }

    private static string Moeda(decimal valor)
        => valor.ToString("0.00", CultureInfo.InvariantCulture).Replace('.', ',');

    private static PagamentoPixResponse Mapear(PagamentoPix p) => new()
    {
        Id = p.Id,
        CardId = p.CardId,
        CodigoPedido = p.CodigoPedido,
        Cliente = p.Cliente,
        Recorrente = p.Recorrente,
        ValorSinal = p.ValorSinal,
        ValorTotal = p.ValorTotal,
        SaldoRetirada = p.SaldoRetirada,
        DataEntrega = p.DataEntrega,
        HoraEntrega = p.HoraEntrega,
        Itens = p.Itens,
        Status = p.Status switch
        {
            StatusPix.Aprovado => "aprovado",
            StatusPix.Rejeitado => "rejeitado",
            _ => "pendente"
        }
    };

    private static RegistroFaturamentoResponse Mapear(RegistroFaturamento r)
    {
        var ehAvulso = string.Equals(r.EmpresaKey, PedidoItemHelper.ChavePedidosAvulsos, StringComparison.OrdinalIgnoreCase)
            || r.Empresa.Contains("avulso", StringComparison.OrdinalIgnoreCase);

        return new RegistroFaturamentoResponse
        {
            EmpresaKey = ehAvulso ? PedidoItemHelper.ChavePedidosAvulsos : r.EmpresaKey,
            Empresa = ehAvulso ? PedidoItemHelper.NomePedidosAvulsos : r.Empresa,
            Data = r.Data,
            Produto = r.Produto,
            Quantidade = r.Quantidade,
            Unidade = r.Unidade,
            PrecoUnitario = r.PrecoUnitario,
            Total = r.Total
        };
    }
}
