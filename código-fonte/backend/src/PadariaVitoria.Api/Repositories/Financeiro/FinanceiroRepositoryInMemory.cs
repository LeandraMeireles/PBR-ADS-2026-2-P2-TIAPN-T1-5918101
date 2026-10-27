using System.Collections.Concurrent;
using PadariaVitoria.Api.Models.Financeiro;

namespace PadariaVitoria.Api.Repositories.Financeiro;

// Armazenamento temporário em memória, trocável por EF Core + MySQL depois.
public sealed class FinanceiroRepositoryInMemory : IFinanceiroRepository
{
    private readonly ConcurrentDictionary<int, PagamentoPix> _pix = new();

    // Faturamento de exemplo (provisório): quando o MySQL existir, virá das vendas reais.
    private readonly List<RegistroFaturamento> _faturamento =
    [
        new() { EmpresaKey = "diamante", Empresa = "Empresa Diamante", Data = "2026-09-28", Produto = "Quiche de Queijo", Quantidade = 24, Unidade = "un", PrecoUnitario = 12.00m, Total = 288.00m },
        new() { EmpresaKey = "diamante", Empresa = "Empresa Diamante", Data = "2026-09-30", Produto = "Bolo de Chocolate", Quantidade = 4, Unidade = "un", PrecoUnitario = 48.00m, Total = 192.00m },
        new() { EmpresaKey = "proativa", Empresa = "Escola Proativa", Data = "2026-09-29", Produto = "Pão Francês", Quantidade = 10, Unidade = "kg", PrecoUnitario = 14.90m, Total = 149.00m },
        new() { EmpresaKey = "proativa", Empresa = "Escola Proativa", Data = "2026-09-30", Produto = "Pão de Queijo", Quantidade = 80, Unidade = "un", PrecoUnitario = 1.50m, Total = 120.00m }
    ];

    public FinanceiroRepositoryInMemory()
    {
        Seed(new PagamentoPix
        {
            Id = 1044,
            CardId = "pixCard1044",
            CodigoPedido = "PED-1044",
            Cliente = "Maria Silva (Avulso)",
            Recorrente = false,
            ValorSinal = 29.30m,
            ValorTotal = 58.60m,
            SaldoRetirada = 29.30m,
            HoraEntrega = "08:00",
            Itens = ["6x Croissant Manteiga", "4x Sonho de Creme"]
        });

        Seed(new PagamentoPix
        {
            Id = 1041,
            CardId = "pixCard1041",
            CodigoPedido = "PED-1041",
            Cliente = "Empresa Diamante",
            Recorrente = true,
            ValorSinal = 144.00m,
            ValorTotal = 288.00m,
            SaldoRetirada = 144.00m,
            HoraEntrega = "07:30",
            Itens = ["24x Quiche de Queijo"]
        });
    }

    private void Seed(PagamentoPix pagamento) => _pix[pagamento.Id] = pagamento;

    public IReadOnlyList<PagamentoPix> ListarPix()
        => _pix.Values.OrderBy(p => p.HoraEntrega).ToList();

    public PagamentoPix? ObterPix(string cardId)
    {
        var chave = cardId.Trim();
        return _pix.Values.FirstOrDefault(p =>
            string.Equals(p.CardId, chave, StringComparison.OrdinalIgnoreCase)
            || p.Id.ToString() == chave
            || $"pixCard{p.Id}".Equals(chave, StringComparison.OrdinalIgnoreCase));
    }

    public void AtualizarPix(PagamentoPix pagamento)
        => _pix[pagamento.Id] = pagamento;

    public IReadOnlyList<RegistroFaturamento> ListarFaturamento()
        => _faturamento;
}
