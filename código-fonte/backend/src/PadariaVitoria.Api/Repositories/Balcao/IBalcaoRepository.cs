using PadariaVitoria.Api.Models.Balcao;

namespace PadariaVitoria.Api.Repositories.Balcao;

public interface IBalcaoRepository
{
    IReadOnlyList<PedidoBalcao> Listar();
    PedidoBalcao? ObterPorId(int pedidoId);
    void Salvar(PedidoBalcao pedido);
    void Atualizar(PedidoBalcao pedido);
}
