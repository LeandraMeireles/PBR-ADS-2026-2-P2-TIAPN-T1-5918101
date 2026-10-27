using System.Collections.Concurrent;
using PadariaVitoria.Api.Models.Recorrencias;

namespace PadariaVitoria.Api.Repositories.Recorrencias;

// Armazenamento temporário em memória. Será trocado por EF Core + MySQL
// sem alterar o restante da aplicação (mesma interface).
public sealed class RecorrenciaRepositoryInMemory : IRecorrenciaRepository
{
    private readonly ConcurrentDictionary<int, Recorrencia> _dados = new();
    private int _proximoId = 1050;

    public RecorrenciaRepositoryInMemory()
    {
        Seed(new Recorrencia
        {
            Id = 1042,
            Cliente = "Escola Proativa",
            TipoCliente = "escola",
            DataEntrega = "13/10/2026",
            HoraEntrega = "06:30",
            Valor = 135.00m,
            Produtos = ["10x Pão Francês", "80x Pão de Queijo"],
            Status = StatusRecorrencia.Ativa
        });

        Seed(new Recorrencia
        {
            Id = 1046,
            Cliente = "Escola Proativa",
            TipoCliente = "escola",
            DataEntrega = "13/10/2026",
            HoraEntrega = "06:30",
            Valor = 135.00m,
            Produtos = ["10x Pão Francês", "80x Pão de Queijo"],
            Status = StatusRecorrencia.Cancelada
        });
    }

    private void Seed(Recorrencia recorrencia) => _dados[recorrencia.Id] = recorrencia;

    public IReadOnlyList<Recorrencia> Listar()
        => _dados.Values.OrderByDescending(r => r.Id).ToList();

    public Recorrencia? ObterPorId(int id)
        => _dados.GetValueOrDefault(id);

    public Recorrencia Adicionar(Recorrencia recorrencia)
    {
        recorrencia.Id = Interlocked.Increment(ref _proximoId);
        _dados[recorrencia.Id] = recorrencia;
        return recorrencia;
    }

    public void Atualizar(Recorrencia recorrencia)
        => _dados[recorrencia.Id] = recorrencia;
}
