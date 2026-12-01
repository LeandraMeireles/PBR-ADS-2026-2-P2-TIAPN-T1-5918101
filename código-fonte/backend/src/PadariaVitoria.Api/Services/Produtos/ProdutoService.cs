using PadariaVitoria.Api.DTOs.Produtos;
using PadariaVitoria.Api.Models.Produtos;
using PadariaVitoria.Api.Repositories.Produtos;

namespace PadariaVitoria.Api.Services.Produtos;

public sealed class ProdutoService(IProdutoRepository repositorio) : IProdutoService
{
    public IReadOnlyList<ProdutoResponse> Listar()
        => repositorio.Listar().Select(Mapear).ToList();

    public (bool ok, ProdutoResponse? produto, string? erro) Criar(SalvarProdutoRequest request)
    {
        var codigo = (request.Codigo ?? string.Empty).Trim();
        var nome = (request.Nome ?? string.Empty).Trim();

        if (string.IsNullOrWhiteSpace(codigo) || string.IsNullOrWhiteSpace(nome) || request.Preco <= 0)
        {
            return (false, null, "Preencha código, nome e um preço válido maior que zero.");
        }

        if (repositorio.ObterPorCodigo(codigo) is not null)
        {
            return (false, null, $"Já existe um produto cadastrado com o código {codigo}.");
        }

        var novo = new Produto
        {
            Codigo = codigo,
            Nome = nome,
            Preco = request.Preco,
            Unidade = string.IsNullOrWhiteSpace(request.Unidade) ? "un" : request.Unidade.Trim(),
            Setor = string.IsNullOrWhiteSpace(request.Setor) ? "Padaria" : request.Setor.Trim(),
            Img = request.Img?.Trim() ?? string.Empty
        };

        repositorio.Adicionar(novo);
        return (true, Mapear(novo), null);
    }

    public (bool ok, ProdutoResponse? produto, string? erro, bool naoEncontrado) Atualizar(string codigoOriginal, SalvarProdutoRequest request)
    {
        var existente = repositorio.ObterPorCodigo(codigoOriginal);
        if (existente is null)
        {
            return (false, null, "Produto não encontrado para atualização.", true);
        }

        var codigo = (request.Codigo ?? string.Empty).Trim();
        var nome = (request.Nome ?? string.Empty).Trim();

        if (string.IsNullOrWhiteSpace(codigo) || string.IsNullOrWhiteSpace(nome) || request.Preco <= 0)
        {
            return (false, null, "Preencha código, nome e um preço válido maior que zero.", false);
        }

        if (!codigo.Equals(codigoOriginal.Trim(), StringComparison.OrdinalIgnoreCase) &&
            repositorio.ObterPorCodigo(codigo) is not null)
        {
            return (false, null, $"Já existe outro produto com o código {codigo}.", false);
        }

        var atualizado = new Produto
        {
            Codigo = codigo,
            Nome = nome,
            Preco = request.Preco,
            Unidade = string.IsNullOrWhiteSpace(request.Unidade) ? "un" : request.Unidade.Trim(),
            Setor = string.IsNullOrWhiteSpace(request.Setor) ? "Padaria" : request.Setor.Trim(),
            Img = request.Img?.Trim() ?? string.Empty
        };

        repositorio.Atualizar(codigoOriginal, atualizado);
        return (true, Mapear(atualizado), null, false);
    }

    public bool Remover(string codigo)
        => repositorio.Remover(codigo);

    private static ProdutoResponse Mapear(Produto p) => new()
    {
        Codigo = p.Codigo,
        Nome = p.Nome,
        Preco = p.Preco,
        Unidade = p.Unidade,
        Setor = p.Setor,
        Img = p.Img
    };
}
