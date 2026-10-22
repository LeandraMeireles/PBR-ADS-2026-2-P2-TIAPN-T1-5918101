using PadariaVitoria.Api.Models.Recorrencias;

namespace PadariaVitoria.Api.Repositories.Recorrencias;

public interface IRecorrenciaRepository
{
    IReadOnlyList<Recorrencia> Listar();
    Recorrencia? ObterPorId(int id);
    Recorrencia Adicionar(Recorrencia recorrencia);
    void Atualizar(Recorrencia recorrencia);
}
