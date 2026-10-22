using PadariaVitoria.Api.DTOs.Recorrencias;

namespace PadariaVitoria.Api.Services.Recorrencias;

public interface IRecorrenciaService
{
    IReadOnlyList<RecorrenciaResponse> Listar();
    RecorrenciaResponse Criar(SalvarRecorrenciaRequest request);
    RecorrenciaResponse? Atualizar(int id, SalvarRecorrenciaRequest request);
    RecorrenciaResponse? ExecutarAcao(int id, string acao);
}
