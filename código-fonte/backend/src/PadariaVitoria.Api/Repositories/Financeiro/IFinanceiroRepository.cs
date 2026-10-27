using PadariaVitoria.Api.Models.Financeiro;

namespace PadariaVitoria.Api.Repositories.Financeiro;

public interface IFinanceiroRepository
{
    IReadOnlyList<PagamentoPix> ListarPix();
    PagamentoPix? ObterPix(string cardId);
    void AtualizarPix(PagamentoPix pagamento);

    // Dados de exemplo até o MySQL existir; depois virá do histórico real de vendas.
    IReadOnlyList<RegistroFaturamento> ListarFaturamento();
}
