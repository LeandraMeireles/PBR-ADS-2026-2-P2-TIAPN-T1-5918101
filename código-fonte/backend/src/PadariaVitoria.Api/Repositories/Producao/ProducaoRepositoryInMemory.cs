using System.Collections.Concurrent;
using PadariaVitoria.Api.Models.Producao;

namespace PadariaVitoria.Api.Repositories.Producao;

// Armazenamento temporário em memória, trocável por EF Core + MySQL depois.
public sealed class ProducaoRepositoryInMemory : IProducaoRepository
{
    private readonly ConcurrentDictionary<int, PedidoProducao> _dados = new();

    public ProducaoRepositoryInMemory()
    {
        Seed(new PedidoProducao
        {
            PedidoId = 1042,
            Codigo = "PED-1042",
            Cliente = "Escola Proativa",
            DiaEntrega = "Seg",
            HoraEntrega = "06:30",
            Atrasado = false,
            Setores =
            [
                new SetorProducao { Setor = "padaria", Itens = "10x Pão Francês", Status = StatusProducao.Pendente }
            ]
        });

        Seed(new PedidoProducao
        {
            PedidoId = 1043,
            Codigo = "PED-1043",
            Cliente = "Empresa Diamante",
            DiaEntrega = "Ter",
            HoraEntrega = "05:00",
            Atrasado = true,
            Setores =
            [
                new SetorProducao { Setor = "salgados", Itens = "24x Quiche de Queijo", Status = StatusProducao.Pendente },
                new SetorProducao { Setor = "confeitaria", Itens = "4x Bolo de Chocolate", Status = StatusProducao.Pendente }
            ]
        });

        Seed(new PedidoProducao
        {
            PedidoId = 1045,
            Codigo = "PED-1045",
            Cliente = "Escola Proativa",
            DiaEntrega = "Qua",
            HoraEntrega = "06:30",
            Atrasado = true,
            Setores =
            [
                new SetorProducao { Setor = "padaria", Itens = "20x Pão Francês", Status = StatusProducao.Pendente }
            ]
        });
    }

    private void Seed(PedidoProducao pedido) => _dados[pedido.PedidoId] = pedido;

    public IReadOnlyList<PedidoProducao> Listar()
        => _dados.Values.Where(p => p.Ativo).OrderBy(p => p.PedidoId).ToList();

    public IReadOnlyList<PedidoProducao> ListarTodos()
        => _dados.Values.OrderBy(p => p.PedidoId).ToList();

    public PedidoProducao? ObterPorId(int pedidoId)
        => _dados.GetValueOrDefault(pedidoId);

    public void Salvar(PedidoProducao pedido)
        => _dados[pedido.PedidoId] = pedido;

    public void Atualizar(PedidoProducao pedido)
        => _dados[pedido.PedidoId] = pedido;

    public void DefinirAtivo(int pedidoId, bool ativo)
    {
        if (_dados.TryGetValue(pedidoId, out var pedido))
        {
            pedido.Ativo = ativo;
        }
    }
}
