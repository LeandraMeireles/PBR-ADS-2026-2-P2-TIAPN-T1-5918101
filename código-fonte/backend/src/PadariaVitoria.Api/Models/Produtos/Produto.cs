namespace PadariaVitoria.Api.Models.Produtos;

public sealed class Produto
{
    public required string Codigo { get; set; }
    public required string Nome { get; set; }
    public decimal Preco { get; set; }
    public string Unidade { get; set; } = "un";
    public string Setor { get; set; } = "Padaria";
    public string Img { get; set; } = string.Empty;
}
