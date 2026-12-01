using System.Globalization;
using System.Text.RegularExpressions;
using PadariaVitoria.Api.Models.Balcao;
using PadariaVitoria.Api.Models.Producao;
using PadariaVitoria.Api.Repositories.Produtos;

namespace PadariaVitoria.Api.Services;

public static partial class PedidoItemHelper
{
    [GeneratedRegex(@"^\s*(\d+(?:[.,]\d+)?)\s*x\s+(.+)$", RegexOptions.IgnoreCase)]
    private static partial Regex ItemRegex();

    public static (decimal Quantidade, string Nome) ParseItemLinha(string linha)
    {
        var texto = (linha ?? string.Empty).Trim();
        var match = ItemRegex().Match(texto);
        if (!match.Success)
        {
            return (1m, texto);
        }

        var qtdRaw = match.Groups[1].Value.Replace(',', '.');
        var qtd = decimal.TryParse(qtdRaw, NumberStyles.Number, CultureInfo.InvariantCulture, out var parsed)
            ? parsed
            : 1m;
        var nome = match.Groups[2].Value.Trim();
        return (qtd, nome);
    }

    public static string NormalizarSetor(string? setor)
    {
        var s = (setor ?? string.Empty).Trim().ToLowerInvariant();
        if (s.Contains("salgado")) return "salgados";
        if (s.Contains("confeit")) return "confeitaria";
        return "padaria";
    }

    public static decimal CalcularValorItens(IEnumerable<string> itens, IProdutoRepository produtoRepo)
    {
        decimal total = 0m;
        foreach (var linha in itens)
        {
            var (qtd, nome) = ParseItemLinha(linha);
            var prod = produtoRepo.ObterPorNome(nome);
            if (prod is not null)
            {
                total += prod.Preco * qtd;
            }
        }
        return Math.Round(total, 2);
    }

    public static List<SetorProducao> AgruparPorSetor(IEnumerable<string> itens, IProdutoRepository produtoRepo)
    {
        var grupos = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);

        foreach (var linha in itens)
        {
            if (string.IsNullOrWhiteSpace(linha)) continue;
            var (_, nome) = ParseItemLinha(linha);
            var prod = produtoRepo.ObterPorNome(nome);
            var setor = NormalizarSetor(prod?.Setor);

            if (!grupos.TryGetValue(setor, out var lista))
            {
                lista = [];
                grupos[setor] = lista;
            }
            lista.Add(linha.Trim());
        }

        if (grupos.Count == 0)
        {
            grupos["padaria"] = ["Itens do pedido"];
        }

        return grupos.Select(g => new SetorProducao
        {
            Setor = g.Key,
            Itens = string.Join(", ", g.Value),
            Status = StatusProducao.Pendente
        }).ToList();
    }

    public static List<ItemBalcao> ConverterParaBalcao(IEnumerable<SetorProducao> setores, IProdutoRepository produtoRepo)
    {
        var itens = new List<ItemBalcao>();

        foreach (var setor in setores)
        {
            var partes = (setor.Itens ?? string.Empty)
                .Split([',', '\n'], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

            foreach (var parte in partes)
            {
                var (qtd, nome) = ParseItemLinha(parte);
                if (string.IsNullOrWhiteSpace(nome)) continue;

                var prod = produtoRepo.ObterPorNome(nome);
                var ehPeso = prod is not null &&
                    (prod.Unidade.Equals("kg", StringComparison.OrdinalIgnoreCase) ||
                     prod.Unidade.Equals("g", StringComparison.OrdinalIgnoreCase));

                var preco = prod?.Preco ?? 0m;
                var qtdInt = Math.Max(1, (int)Math.Round(qtd));

                itens.Add(new ItemBalcao
                {
                    Nome = prod?.Nome ?? nome,
                    Tipo = ehPeso ? "weight" : "unit",
                    Preco = preco,
                    Peso = ehPeso ? 0m : null,
                    Quantidade = qtdInt,
                    Total = ehPeso ? 0m : Math.Round(preco * qtdInt, 2)
                });
            }
        }

        return itens;
    }

    public const string ChavePedidosAvulsos = "avulso";
    public const string NomePedidosAvulsos = "Pedidos Avulsos";

    public static bool EhPedidoRecorrente(string? tipo, string? cliente = null)
    {
        var t = (tipo ?? string.Empty).Trim().ToLowerInvariant();
        if (t.Contains("recorrente")) return true;
        if (t.Contains("avulso")) return false;

        var c = (cliente ?? string.Empty).Trim().ToLowerInvariant();
        if (c.Contains("avulso")) return false;

        return false;
    }

    public static (string EmpresaKey, string EmpresaNome) ResolverCategoriaFaturamento(string? tipo, string? cliente)
    {
        if (!EhPedidoRecorrente(tipo, cliente))
        {
            return (ChavePedidosAvulsos, NomePedidosAvulsos);
        }

        var nome = string.IsNullOrWhiteSpace(cliente) ? "Empresa" : cliente.Trim();
        return (GerarEmpresaKey(nome), nome);
    }

    public static string GerarEmpresaKey(string cliente)
    {
        var norm = (cliente ?? string.Empty).Trim().ToLowerInvariant();
        if (norm.Contains("diamante")) return "diamante";
        if (norm.Contains("proativa")) return "proativa";
        if (norm.Contains("avulso")) return ChavePedidosAvulsos;

        var slug = new string(norm
            .Select(ch => char.IsLetterOrDigit(ch) ? ch : '-')
            .ToArray())
            .Trim('-');

        return string.IsNullOrWhiteSpace(slug) ? "cliente" : slug;
    }
}
