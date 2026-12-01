using System.Collections.Concurrent;
using PadariaVitoria.Api.Models.Balcao;

namespace PadariaVitoria.Api.Repositories.Balcao;

// Armazenamento temporário em memória, trocável por EF Core + MySQL depois.
public sealed class BalcaoRepositoryInMemory : IBalcaoRepository
{
    private readonly ConcurrentDictionary<int, PedidoBalcao> _dados = new();

    public BalcaoRepositoryInMemory()
    {
        Seed(new PedidoBalcao
        {
            Id = 1042,
            Codigo = "PED-1042",
            Cliente = "Escola Proativa",
            DataEntrega = "20/10/2026",
            HoraEntrega = "06:30",
            Tipo = "Recorrente (mensal)",
            SinalPago = 0m,
            Itens =
            [
                new ItemBalcao { Nome = "Pão Francês", Tipo = "weight", Preco = 14.90m, Peso = 40m, Total = 596.00m },
                new ItemBalcao { Nome = "Pão de Queijo", Tipo = "unit", Preco = 120.00m, Total = 120.00m }
            ]
        });

        Seed(new PedidoBalcao
        {
            Id = 1043,
            Codigo = "PED-1043",
            Cliente = "Empresa Diamante",
            DataEntrega = "20/10/2026",
            HoraEntrega = "07:00",
            Tipo = "Recorrente (mensal)",
            SinalPago = 0m,
            Itens =
            [
                new ItemBalcao { Nome = "Quiche de Queijo", Tipo = "unit", Preco = 288.00m, Total = 288.00m },
                new ItemBalcao { Nome = "Bolo de Chocolate", Tipo = "unit", Preco = 192.00m, Total = 192.00m }
            ]
        });

        Seed(new PedidoBalcao
        {
            Id = 1044,
            Codigo = "PED-1044",
            Cliente = "Maria Silva",
            DataEntrega = "20/10/2026",
            HoraEntrega = "08:00",
            Tipo = "Avulso",
            SinalPago = 0m,
            Itens =
            [
                new ItemBalcao { Nome = "Croissant Manteiga", Tipo = "unit", Preco = 6.50m, Total = 6.50m },
                new ItemBalcao { Nome = "Frios (Presunto)", Tipo = "weight", Preco = 49.90m, Peso = 1.044m, Total = 52.10m }
            ]
        });

        Seed(new PedidoBalcao
        {
            Id = 1045,
            Codigo = "PED-1045",
            Cliente = "Escola Proativa",
            DataEntrega = "21/10/2026",
            HoraEntrega = "06:30",
            Tipo = "Recorrente (mensal)",
            SinalPago = 0m,
            Itens =
            [
                new ItemBalcao { Nome = "Pão de Queijo", Tipo = "unit", Preco = 30.00m, Total = 30.00m }
            ]
        });

        Seed(new PedidoBalcao
        {
            Id = 1040,
            Codigo = "PED-1040",
            Cliente = "Empresa Diamante",
            DataEntrega = "20/10/2026",
            HoraEntrega = "06:00",
            Tipo = "Recorrente (mensal)",
            SinalPago = 0m,
            Itens =
            [
                new ItemBalcao { Nome = "Pão Francês", Tipo = "weight", Preco = 14.90m, Peso = 4m, Total = 59.60m },
                new ItemBalcao { Nome = "Pão de Queijo", Tipo = "unit", Preco = 28.40m, Total = 28.40m }
            ]
        });
    }

    private void Seed(PedidoBalcao pedido) => _dados[pedido.Id] = pedido;

    public IReadOnlyList<PedidoBalcao> Listar()
        => _dados.Values.OrderBy(p => p.HoraEntrega).ToList();

    public PedidoBalcao? ObterPorId(int pedidoId)
        => _dados.GetValueOrDefault(pedidoId);

    public void Salvar(PedidoBalcao pedido)
        => _dados[pedido.Id] = pedido;

    public void Atualizar(PedidoBalcao pedido)
        => _dados[pedido.Id] = pedido;
}
