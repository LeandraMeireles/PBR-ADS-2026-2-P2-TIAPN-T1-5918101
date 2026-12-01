using PadariaVitoria.Api.Models.Financeiro;

namespace PadariaVitoria.Api.Repositories.Financeiro;

public interface IFinanceiroRepository
{
    IReadOnlyList<PagamentoPix> ListarPix();
    PagamentoPix? ObterPix(string cardId);
    void AtualizarPix(PagamentoPix pagamento);

    IReadOnlyList<RegistroFaturamento> ListarFaturamento();
    void AdicionarFaturamento(IEnumerable<RegistroFaturamento> registros);
}
