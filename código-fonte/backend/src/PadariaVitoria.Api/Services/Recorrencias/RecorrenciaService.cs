using PadariaVitoria.Api.DTOs.Recorrencias;
using PadariaVitoria.Api.Models.Recorrencias;
using PadariaVitoria.Api.Repositories.Recorrencias;

namespace PadariaVitoria.Api.Services.Recorrencias;

public sealed class RecorrenciaService(IRecorrenciaRepository repositorio) : IRecorrenciaService
{
    public IReadOnlyList<RecorrenciaResponse> Listar()
        => repositorio.Listar().Select(Mapear).ToList();

    public RecorrenciaResponse Criar(SalvarRecorrenciaRequest request)
    {
        var nova = new Recorrencia
        {
            Cliente = request.ClientName?.Trim() ?? "Nova Empresa",
            TipoCliente = string.IsNullOrWhiteSpace(request.TipoCliente) ? "escola" : request.TipoCliente.Trim(),
            DataEntrega = request.Date?.Trim() ?? string.Empty,
            HoraEntrega = request.Time?.Trim() ?? string.Empty,
            Valor = request.Valor ?? 0m,
            Produtos = request.Products ?? [],
            Status = StatusRecorrencia.Ativa
        };

        return Mapear(repositorio.Adicionar(nova));
    }

    public RecorrenciaResponse? Atualizar(int id, SalvarRecorrenciaRequest request)
    {
        var existente = repositorio.ObterPorId(id);
        if (existente is null)
        {
            return null;
        }

        existente.Cliente = request.ClientName?.Trim() ?? existente.Cliente;
        if (!string.IsNullOrWhiteSpace(request.TipoCliente))
        {
            existente.TipoCliente = request.TipoCliente.Trim();
        }
        existente.DataEntrega = request.Date?.Trim() ?? existente.DataEntrega;
        existente.HoraEntrega = request.Time?.Trim() ?? existente.HoraEntrega;
        if (request.Valor.HasValue)
        {
            existente.Valor = request.Valor.Value;
        }
        if (request.Products is { Count: > 0 })
        {
            existente.Produtos = request.Products;
        }

        repositorio.Atualizar(existente);
        return Mapear(existente);
    }

    public RecorrenciaResponse? ExecutarAcao(int id, string acao)
    {
        var existente = repositorio.ObterPorId(id);
        if (existente is null)
        {
            return null;
        }

        existente.Status = acao.Trim().ToLowerInvariant() switch
        {
            "skip" => StatusRecorrencia.PuladaHoje,
            "pause" => StatusRecorrencia.Pausada,
            "cancel" => StatusRecorrencia.Cancelada,
            "reactivate" => StatusRecorrencia.Ativa,
            _ => existente.Status
        };

        repositorio.Atualizar(existente);
        return Mapear(existente);
    }

    private static RecorrenciaResponse Mapear(Recorrencia r) => new()
    {
        Id = r.Id,
        Cliente = r.Cliente,
        TipoCliente = r.TipoCliente,
        DataEntrega = r.DataEntrega,
        HoraEntrega = r.HoraEntrega,
        Valor = r.Valor,
        Produtos = r.Produtos,
        Status = r.Status.ToString(),
        Ativo = r.Status is StatusRecorrencia.Ativa or StatusRecorrencia.PuladaHoje
    };
}
