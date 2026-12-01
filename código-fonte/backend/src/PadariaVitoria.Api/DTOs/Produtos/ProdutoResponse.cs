namespace PadariaVitoria.Api.DTOs.Produtos;

public sealed class ProdutoResponse
{
    public required string Codigo { get; init; }
    public required string Nome { get; init; }
    public required decimal Preco { get; init; }
    public required string Unidade { get; init; }
    public required string Setor { get; init; }
    public required string Img { get; init; }
}
