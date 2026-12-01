using PadariaVitoria.Api.Data;
using PadariaVitoria.Api.DTOs.Recorrencias;
using PadariaVitoria.Api.Models.Producao;
using PadariaVitoria.Api.Models.Recorrencias;
using PadariaVitoria.Api.Repositories.Balcao;
using PadariaVitoria.Api.Repositories.Producao;
using PadariaVitoria.Api.Repositories.Produtos;
using PadariaVitoria.Api.Repositories.Recorrencias;

namespace PadariaVitoria.Api.Services.Recorrencias;

public sealed class RecorrenciaService(
    IRecorrenciaRepository repositorio,
    IProducaoRepository producaoRepositorio,
    IBalcaoRepository balcaoRepositorio,
    IProdutoRepository produtoRepositorio) : IRecorrenciaService
{
    public IReadOnlyList<RecorrenciaResponse> Listar()
        => repositorio.Listar().Select(Mapear).ToList();

    public RecorrenciaResponse Criar(SalvarRecorrenciaRequest request)
    {
        var produtos = request.Products ?? [];
        var valorCalculado = request.Valor is > 0
            ? request.Valor.Value
            : PedidoItemHelper.CalcularValorItens(produtos, produtoRepositorio);

        var nova = new Recorrencia
        {
            Cliente = request.ClientName?.Trim() ?? "Nova Empresa",
            TipoCliente = string.IsNullOrWhiteSpace(request.TipoCliente) ? "escola" : request.TipoCliente.Trim(),
            DataEntrega = request.Date?.Trim() ?? string.Empty,
            HoraEntrega = request.Time?.Trim() ?? string.Empty,
            Valor = valorCalculado,
            Produtos = produtos,
            Status = StatusRecorrencia.Ativa
        };

        var salva = repositorio.Adicionar(nova);

        // Gera automaticamente o pedido na fila de produção
        var pedidoProducao = new PedidoProducao
        {
            PedidoId = salva.Id,
            Codigo = $"PED-{salva.Id}",
            Cliente = salva.Cliente,
            DataEntrega = salva.DataEntrega,
            DiaEntrega = SqliteDatabase.DiaSemanaFromBrDate(salva.DataEntrega),
            HoraEntrega = salva.HoraEntrega,
            Atrasado = false,
            Tipo = "Recorrente",
            SinalPago = 0m,
            Ativo = true,
            Setores = PedidoItemHelper.AgruparPorSetor(salva.Produtos, produtoRepositorio)
        };
        producaoRepositorio.Salvar(pedidoProducao);

        return Mapear(salva);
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

        if (request.Products is { Count: > 0 })
        {
            existente.Produtos = request.Products;
        }

        existente.Valor = request.Valor is > 0
            ? request.Valor.Value
            : PedidoItemHelper.CalcularValorItens(existente.Produtos, produtoRepositorio);

        repositorio.Atualizar(existente);

        // Atualiza pedido em produção se ainda não foi encaminhado para o balcão
        var prod = producaoRepositorio.ObterPorId(id);
        if (prod is not null && prod.Ativo && balcaoRepositorio.ObterPorId(id) is null)
        {
            prod.Cliente = existente.Cliente;
            prod.DataEntrega = existente.DataEntrega;
            prod.DiaEntrega = SqliteDatabase.DiaSemanaFromBrDate(existente.DataEntrega);
            prod.HoraEntrega = existente.HoraEntrega;
            prod.Setores = PedidoItemHelper.AgruparPorSetor(existente.Produtos, produtoRepositorio);
            producaoRepositorio.Salvar(prod);
        }

        return Mapear(existente);
    }

    public RecorrenciaResponse? ExecutarAcao(int id, string acao)
    {
        var existente = repositorio.ObterPorId(id);
        if (existente is null)
        {
            return null;
        }

        // Valida transições de estado: evita ações sem sentido (ex: skip em cancelada)
        var novoStatus = acao.Trim().ToLowerInvariant() switch
        {
            "skip" when existente.Status is StatusRecorrencia.Ativa or StatusRecorrencia.PuladaHoje
                => StatusRecorrencia.PuladaHoje,
            "pause" when existente.Status is StatusRecorrencia.Ativa or StatusRecorrencia.PuladaHoje
                => StatusRecorrencia.Pausada,
            "cancel" when existente.Status is not StatusRecorrencia.Cancelada
                => StatusRecorrencia.Cancelada,
            "reactivate" when existente.Status is not StatusRecorrencia.Ativa
                => StatusRecorrencia.Ativa,
            _ => existente.Status
        };

        existente.Status = novoStatus;
        repositorio.Atualizar(existente);

        // Sincroniza visibilidade em produção se o pedido ainda não foi finalizado no balcão
        if (balcaoRepositorio.ObterPorId(id) is null && producaoRepositorio.ObterPorId(id) is not null)
        {
            producaoRepositorio.DefinirAtivo(id, novoStatus == StatusRecorrencia.Ativa);
        }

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
