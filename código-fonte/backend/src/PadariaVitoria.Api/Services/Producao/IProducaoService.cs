using PadariaVitoria.Api.DTOs.Producao;
using PadariaVitoria.Api.Models.Producao;

namespace PadariaVitoria.Api.Services.Producao;

public interface IProducaoService
{
    IReadOnlyList<PedidoProducaoResponse> Listar(string? setorFiltro);
    PedidoProducaoResponse? AtualizarStatusSetor(int pedidoId, string setor, StatusProducao status);
}
