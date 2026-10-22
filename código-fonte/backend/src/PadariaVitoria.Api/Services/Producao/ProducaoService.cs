using PadariaVitoria.Api.DTOs.Producao;
using PadariaVitoria.Api.Models.Producao;
using PadariaVitoria.Api.Repositories.Producao;

namespace PadariaVitoria.Api.Services.Producao;

public sealed class ProducaoService(IProducaoRepository repositorio) : IProducaoService
{
    public IReadOnlyList<PedidoProducaoResponse> Listar(string? setorFiltro)
    {
        var resultado = new List<PedidoProducaoResponse>();

        foreach (var pedido in repositorio.Listar())
        {
            var setores = string.IsNullOrWhiteSpace(setorFiltro)
                ? pedido.Setores
                : pedido.Setores
                    .Where(s => string.Equals(s.Setor, setorFiltro, StringComparison.OrdinalIgnoreCase))
                    .ToList();

            if (setores.Count == 0)
            {
                continue;
            }

            resultado.Add(Mapear(pedido, setores));
        }

        return resultado;
    }

    public PedidoProducaoResponse? AtualizarStatusSetor(int pedidoId, string setor, StatusProducao status)
    {
        var pedido = repositorio.ObterPorId(pedidoId);

        var alvo = pedido?.Setores
            .FirstOrDefault(s => string.Equals(s.Setor, setor, StringComparison.OrdinalIgnoreCase));

        if (pedido is null || alvo is null)
        {
            return null;
        }

        alvo.Status = status;
        repositorio.Atualizar(pedido);
        return Mapear(pedido, pedido.Setores);
    }

    private static PedidoProducaoResponse Mapear(PedidoProducao pedido, IReadOnlyList<SetorProducao> setores) => new()
    {
        PedidoId = pedido.PedidoId,
        Codigo = pedido.Codigo,
        Cliente = pedido.Cliente,
        DiaEntrega = pedido.DiaEntrega,
        HoraEntrega = pedido.HoraEntrega,
        Atrasado = pedido.Atrasado,
        Setores = setores.Select(s => new SetorProducaoResponse
        {
            Setor = s.Setor,
            Itens = s.Itens,
            Status = StatusProducaoMapper.ParaTexto(s.Status)
        }).ToList()
    };
}
