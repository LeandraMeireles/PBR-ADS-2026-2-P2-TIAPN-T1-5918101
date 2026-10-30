using PadariaVitoria.Api.DTOs.Financeiro;

namespace PadariaVitoria.Api.Services.Financeiro;

public interface IFinanceiroService
{
    IReadOnlyList<PagamentoPixResponse> ListarPixPendentes();
    PagamentoPixResponse? DecidirPix(string cardId, string decisao);
    IReadOnlyList<RegistroFaturamentoResponse> ListarFaturamento(string? empresas);
    byte[] GerarCsvFaturamento(string? empresas);
}
