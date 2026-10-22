using PadariaVitoria.Api.DTOs.Balcao;
using PadariaVitoria.Api.Models.Balcao;
using PadariaVitoria.Api.Repositories.Balcao;

namespace PadariaVitoria.Api.Services.Balcao;

public sealed class BalcaoService(IBalcaoRepository repositorio) : IBalcaoService
{
    // A fila de expedição mostra apenas pedidos aguardando montagem.
    public IReadOnlyList<PedidoBalcaoResponse> Listar()
        => repositorio.Listar()
            .Where(p => p.Status == StatusPedidoBalcao.AguardandoMontagem)
            .Select(Mapear)
            .ToList();

    public PedidoBalcaoResponse? Devolver(int pedidoId, string setor, string motivo)
    {
        var pedido = repositorio.ObterPorId(pedidoId);
        if (pedido is null)
        {
            return null;
        }

        pedido.Status = StatusPedidoBalcao.Devolvido;
        pedido.SetorDevolucao = setor;
        pedido.MotivoDevolucao = motivo;
        repositorio.Atualizar(pedido);
        return Mapear(pedido);
    }

    public PedidoBalcaoResponse? Liquidar(int pedidoId, decimal total)
    {
        var pedido = repositorio.ObterPorId(pedidoId);
        if (pedido is null)
        {
            return null;
        }

        pedido.Status = StatusPedidoBalcao.Liquidado;
        pedido.SinalPago = total;
        repositorio.Atualizar(pedido);
        return Mapear(pedido);
    }

    private static PedidoBalcaoResponse Mapear(PedidoBalcao pedido)
    {
        var total = pedido.Itens.Sum(i => i.Total);

        return new PedidoBalcaoResponse
        {
            Id = pedido.Id,
            Codigo = pedido.Codigo,
            Cliente = pedido.Cliente,
            DataEntrega = pedido.DataEntrega,
            HoraEntrega = pedido.HoraEntrega,
            Tipo = pedido.Tipo,
            Itens = pedido.Itens.Select(i => new ItemBalcaoResponse
            {
                Nome = i.Nome,
                Tipo = i.Tipo,
                Preco = i.Preco,
                Peso = i.Peso,
                Total = i.Total
            }).ToList(),
            Total = total,
            SinalPago = pedido.SinalPago,
            SaldoDevedor = total - pedido.SinalPago,
            Status = pedido.Status switch
            {
                StatusPedidoBalcao.Devolvido => "devolvido",
                StatusPedidoBalcao.Liquidado => "liquidado",
                _ => "aguardando"
            }
        };
    }
}
