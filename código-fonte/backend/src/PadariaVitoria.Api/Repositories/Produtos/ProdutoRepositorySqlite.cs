using PadariaVitoria.Api.Data;
using PadariaVitoria.Api.Models.Produtos;

namespace PadariaVitoria.Api.Repositories.Produtos;

public sealed class ProdutoRepositorySqlite(SqliteDatabase db) : IProdutoRepository
{
    public IReadOnlyList<Produto> Listar()
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT codigo, nome, preco, unidade, setor, img
            FROM produtos
            ORDER BY CAST(codigo AS INTEGER), codigo;
            """;

        var lista = new List<Produto>();
        using var reader = cmd.ExecuteReader();
        while (reader.Read())
        {
            lista.Add(Map(reader));
        }
        return lista;
    }

    public Produto? ObterPorCodigo(string codigo)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT codigo, nome, preco, unidade, setor, img
            FROM produtos
            WHERE LOWER(codigo) = LOWER($codigo)
            LIMIT 1;
            """;
        cmd.Parameters.AddWithValue("$codigo", codigo.Trim());

        using var reader = cmd.ExecuteReader();
        return reader.Read() ? Map(reader) : null;
    }

    public Produto? ObterPorNome(string nome)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT codigo, nome, preco, unidade, setor, img
            FROM produtos
            WHERE LOWER(nome) = LOWER($nome)
            LIMIT 1;
            """;
        cmd.Parameters.AddWithValue("$nome", nome.Trim());

        using var reader = cmd.ExecuteReader();
        return reader.Read() ? Map(reader) : null;
    }

    public void Adicionar(Produto produto)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO produtos (codigo, nome, preco, unidade, setor, img)
            VALUES ($codigo, $nome, $preco, $unidade, $setor, $img);
            """;
        cmd.Parameters.AddWithValue("$codigo", produto.Codigo);
        cmd.Parameters.AddWithValue("$nome", produto.Nome);
        cmd.Parameters.AddWithValue("$preco", (double)produto.Preco);
        cmd.Parameters.AddWithValue("$unidade", produto.Unidade);
        cmd.Parameters.AddWithValue("$setor", produto.Setor);
        cmd.Parameters.AddWithValue("$img", produto.Img);
        cmd.ExecuteNonQuery();
    }

    public void Atualizar(string codigoOriginal, Produto produto)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE produtos
            SET codigo = $codigo, nome = $nome, preco = $preco, unidade = $unidade, setor = $setor, img = $img
            WHERE LOWER(codigo) = LOWER($original);
            """;
        cmd.Parameters.AddWithValue("$codigo", produto.Codigo);
        cmd.Parameters.AddWithValue("$nome", produto.Nome);
        cmd.Parameters.AddWithValue("$preco", (double)produto.Preco);
        cmd.Parameters.AddWithValue("$unidade", produto.Unidade);
        cmd.Parameters.AddWithValue("$setor", produto.Setor);
        cmd.Parameters.AddWithValue("$img", produto.Img);
        cmd.Parameters.AddWithValue("$original", codigoOriginal.Trim());
        cmd.ExecuteNonQuery();
    }

    public bool Remover(string codigo)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "DELETE FROM produtos WHERE LOWER(codigo) = LOWER($codigo);";
        cmd.Parameters.AddWithValue("$codigo", codigo.Trim());
        return cmd.ExecuteNonQuery() > 0;
    }

    private static Produto Map(Microsoft.Data.Sqlite.SqliteDataReader reader) => new()
    {
        Codigo = reader.GetString(0),
        Nome = reader.GetString(1),
        Preco = Convert.ToDecimal(reader.GetDouble(2)),
        Unidade = reader.GetString(3),
        Setor = reader.GetString(4),
        Img = reader.IsDBNull(5) ? string.Empty : reader.GetString(5)
    };
}
