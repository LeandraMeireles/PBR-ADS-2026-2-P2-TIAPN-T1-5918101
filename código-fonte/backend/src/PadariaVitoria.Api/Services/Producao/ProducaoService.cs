using PadariaVitoria.Api.DTOs.Producao;
using PadariaVitoria.Api.Models.Balcao;
using PadariaVitoria.Api.Models.Producao;
using PadariaVitoria.Api.Repositories.Balcao;
using PadariaVitoria.Api.Repositories.Producao;
using PadariaVitoria.Api.Repositories.Produtos;

namespace PadariaVitoria.Api.Services.Producao;

public sealed class ProducaoService(
    IProducaoRepository repositorio,
    IBalcaoRepository balcaoRepositorio,
    IProdutoRepository produtoRepositorio) : IProducaoService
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

        var todosConcluidos = pedido.Setores.All(s => s.Status == StatusProducao.Concluido);
        if (todosConcluidos)
        {
            pedido.Ativo = false;
            repositorio.Atualizar(pedido);
            EncaminharParaBalcao(pedido);
        }
        else
        {
            repositorio.Atualizar(pedido);
        }

        return Mapear(pedido, pedido.Setores);
    }

    private void EncaminharParaBalcao(PedidoProducao pedido)
    {
        var existente = balcaoRepositorio.ObterPorId(pedido.PedidoId);
        if (existente is not null)
        {
            // Caso tenha voltado de uma devolução, retorna para a fila do balcão preservando os itens originais.
            if (existente.Status == StatusPedidoBalcao.Devolvido)
            {
                existente.Status = StatusPedidoBalcao.AguardandoMontagem;
                existente.MotivoDevolucao = null;
                existente.SetorDevolucao = null;
                balcaoRepositorio.Atualizar(existente);
            }
            return;
        }

        var itens = PedidoItemHelper.ConverterParaBalcao(pedido.Setores, produtoRepositorio);
        var novoPedidoBalcao = new PedidoBalcao
        {
            Id = pedido.PedidoId,
            Codigo = pedido.Codigo,
            Cliente = pedido.Cliente,
            DataEntrega = pedido.DataEntrega,
            HoraEntrega = pedido.HoraEntrega,
            Tipo = pedido.Tipo,
            Itens = itens,
            SinalPago = pedido.SinalPago,
            Status = StatusPedidoBalcao.AguardandoMontagem
        };

        balcaoRepositorio.Salvar(novoPedidoBalcao);
    }

    private static PedidoProducaoResponse Mapear(PedidoProducao pedido, IReadOnlyList<SetorProducao> setores) => new()
    {
        PedidoId = pedido.PedidoId,
        Codigo = pedido.Codigo,
        Cliente = pedido.Cliente,
        DataEntrega = pedido.DataEntrega,
        DiaEntrega = pedido.DiaEntrega,
        HoraEntrega = pedido.HoraEntrega,
        Atrasado = pedido.Atrasado,
        Setores = setores.Select(s => new SetorProducaoResponse
        {
            Setor = s.Setor,
            Itens = s.Itens,
            Status = StatusProducaoMapper.ParaTexto(s.Status),
            ObservacaoDevolucao = s.ObservacaoDevolucao
        }).ToList()
    };
}
