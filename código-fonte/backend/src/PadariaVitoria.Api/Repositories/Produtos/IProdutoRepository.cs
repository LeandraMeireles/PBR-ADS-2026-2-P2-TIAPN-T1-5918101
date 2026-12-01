using PadariaVitoria.Api.Models.Produtos;

namespace PadariaVitoria.Api.Repositories.Produtos;

public interface IProdutoRepository
{
    IReadOnlyList<Produto> Listar();
    Produto? ObterPorCodigo(string codigo);
    Produto? ObterPorNome(string nome);
    void Adicionar(Produto produto);
    void Atualizar(string codigoOriginal, Produto produto);
    bool Remover(string codigo);
}
