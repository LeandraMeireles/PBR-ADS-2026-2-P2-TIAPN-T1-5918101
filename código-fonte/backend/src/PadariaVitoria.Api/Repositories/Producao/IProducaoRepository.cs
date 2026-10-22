using PadariaVitoria.Api.Models.Producao;

namespace PadariaVitoria.Api.Repositories.Producao;

public interface IProducaoRepository
{
    IReadOnlyList<PedidoProducao> Listar();
    PedidoProducao? ObterPorId(int pedidoId);
    void Atualizar(PedidoProducao pedido);
}
