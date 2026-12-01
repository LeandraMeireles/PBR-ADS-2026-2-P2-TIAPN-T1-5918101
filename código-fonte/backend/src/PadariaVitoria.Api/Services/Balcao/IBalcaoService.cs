using PadariaVitoria.Api.DTOs.Balcao;

namespace PadariaVitoria.Api.Services.Balcao;

public interface IBalcaoService
{
    IReadOnlyList<PedidoBalcaoResponse> Listar();
    PedidoBalcaoResponse? Devolver(int pedidoId, string setor, string motivo);
    PedidoBalcaoResponse? Liquidar(int pedidoId, LiquidarRequest request);
}
