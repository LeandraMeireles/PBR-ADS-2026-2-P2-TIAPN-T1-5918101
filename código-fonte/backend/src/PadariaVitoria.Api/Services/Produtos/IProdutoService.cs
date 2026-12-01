using PadariaVitoria.Api.DTOs.Produtos;

namespace PadariaVitoria.Api.Services.Produtos;

public interface IProdutoService
{
    IReadOnlyList<ProdutoResponse> Listar();
    (bool ok, ProdutoResponse? produto, string? erro) Criar(SalvarProdutoRequest request);
    (bool ok, ProdutoResponse? produto, string? erro, bool naoEncontrado) Atualizar(string codigoOriginal, SalvarProdutoRequest request);
    bool Remover(string codigo);
}
