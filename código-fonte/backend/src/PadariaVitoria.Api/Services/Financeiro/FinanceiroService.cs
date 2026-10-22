using System.Globalization;
using System.Text;
using PadariaVitoria.Api.DTOs.Financeiro;
using PadariaVitoria.Api.Models.Financeiro;
using PadariaVitoria.Api.Repositories.Financeiro;

namespace PadariaVitoria.Api.Services.Financeiro;

public sealed class FinanceiroService(IFinanceiroRepository repositorio) : IFinanceiroService
{
    public IReadOnlyList<PagamentoPixResponse> ListarPixPendentes()
        => repositorio.ListarPix()
            .Where(p => p.Status == StatusPix.Pendente)
            .Select(Mapear)
            .ToList();

    public PagamentoPixResponse? DecidirPix(string cardId, string decisao)
    {
        var pagamento = repositorio.ObterPix(cardId);
        if (pagamento is null)
        {
            return null;
        }

        pagamento.Status = decisao.Trim().ToLowerInvariant() switch
        {
            "approve" => StatusPix.Aprovado,
            "reject" => StatusPix.Rejeitado,
            _ => pagamento.Status
        };

        repositorio.AtualizarPix(pagamento);
        return Mapear(pagamento);
    }

    public IReadOnlyList<RegistroFaturamentoResponse> ListarFaturamento(string? empresas)
        => FiltrarFaturamento(empresas).Select(Mapear).ToList();

    public byte[] GerarCsvFaturamento(string? empresas)
    {
        var registros = FiltrarFaturamento(empresas);

        var sb = new StringBuilder();
        sb.Append('\uFEFF'); // BOM para o Excel reconhecer UTF-8
        sb.Append("Empresa;Data;Produto;Quantidade;Unidade;Preco Unitario;Total\r\n");

        foreach (var r in registros)
        {
            sb.Append($"{r.Empresa};{r.Data};{r.Produto};{r.Quantidade};{r.Unidade};{Moeda(r.PrecoUnitario)};{Moeda(r.Total)}\r\n");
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

        return registros.Where(r => chaves.Contains(r.EmpresaKey)).ToList();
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
        HoraEntrega = p.HoraEntrega,
        Itens = p.Itens,
        Status = p.Status switch
        {
            StatusPix.Aprovado => "aprovado",
            StatusPix.Rejeitado => "rejeitado",
            _ => "pendente"
        }
    };

    private static RegistroFaturamentoResponse Mapear(RegistroFaturamento r) => new()
    {
        EmpresaKey = r.EmpresaKey,
        Empresa = r.Empresa,
        Data = r.Data,
        Produto = r.Produto,
        Quantidade = r.Quantidade,
        Unidade = r.Unidade,
        PrecoUnitario = r.PrecoUnitario,
        Total = r.Total
    };
}
