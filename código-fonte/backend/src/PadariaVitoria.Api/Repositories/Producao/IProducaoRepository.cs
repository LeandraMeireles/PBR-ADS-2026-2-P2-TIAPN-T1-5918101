using PadariaVitoria.Api.Models.Producao;

namespace PadariaVitoria.Api.Repositories.Producao;

public interface IProducaoRepository
{
    IReadOnlyList<PedidoProducao> Listar();
    IReadOnlyList<PedidoProducao> ListarTodos();
    PedidoProducao? ObterPorId(int pedidoId);
    void Salvar(PedidoProducao pedido);
    void Atualizar(PedidoProducao pedido);
    void DefinirAtivo(int pedidoId, bool ativo);
}
