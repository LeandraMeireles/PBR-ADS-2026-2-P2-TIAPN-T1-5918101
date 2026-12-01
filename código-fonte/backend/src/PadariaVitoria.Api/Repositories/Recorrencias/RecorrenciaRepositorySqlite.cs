using System.Text.Json;
using Microsoft.Data.Sqlite;
using PadariaVitoria.Api.Data;
using PadariaVitoria.Api.Models.Recorrencias;

namespace PadariaVitoria.Api.Repositories.Recorrencias;

public sealed class RecorrenciaRepositorySqlite(SqliteDatabase db) : IRecorrenciaRepository
{
    public IReadOnlyList<Recorrencia> Listar()
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT id, cliente, tipo_cliente, data_entrega, hora_entrega, valor, produtos_json, status
            FROM recorrencias
            ORDER BY id DESC;
            """;

        var lista = new List<Recorrencia>();
        using var reader = cmd.ExecuteReader();
        while (reader.Read())
        {
            lista.Add(Map(reader));
        }
        return lista;
    }

    public Recorrencia? ObterPorId(int id)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT id, cliente, tipo_cliente, data_entrega, hora_entrega, valor, produtos_json, status
            FROM recorrencias
            WHERE id = $id
            LIMIT 1;
            """;
        cmd.Parameters.AddWithValue("$id", id);

        using var reader = cmd.ExecuteReader();
        return reader.Read() ? Map(reader) : null;
    }

    public Recorrencia Adicionar(Recorrencia recorrencia)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO recorrencias (cliente, tipo_cliente, data_entrega, hora_entrega, valor, produtos_json, status)
            VALUES ($cliente, $tipo, $data, $hora, $valor, $produtos, $status);
            SELECT last_insert_rowid();
            """;
        cmd.Parameters.AddWithValue("$cliente", recorrencia.Cliente);
        cmd.Parameters.AddWithValue("$tipo", recorrencia.TipoCliente);
        cmd.Parameters.AddWithValue("$data", recorrencia.DataEntrega);
        cmd.Parameters.AddWithValue("$hora", recorrencia.HoraEntrega);
        cmd.Parameters.AddWithValue("$valor", (double)recorrencia.Valor);
        cmd.Parameters.AddWithValue("$produtos", JsonSerializer.Serialize(recorrencia.Produtos));
        cmd.Parameters.AddWithValue("$status", recorrencia.Status.ToString());

        var id = Convert.ToInt32(cmd.ExecuteScalar());
        recorrencia.Id = id;
        return recorrencia;
    }

    public void Atualizar(Recorrencia recorrencia)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE recorrencias
            SET cliente = $cliente,
                tipo_cliente = $tipo,
                data_entrega = $data,
                hora_entrega = $hora,
                valor = $valor,
                produtos_json = $produtos,
                status = $status
            WHERE id = $id;
            """;
        cmd.Parameters.AddWithValue("$id", recorrencia.Id);
        cmd.Parameters.AddWithValue("$cliente", recorrencia.Cliente);
        cmd.Parameters.AddWithValue("$tipo", recorrencia.TipoCliente);
        cmd.Parameters.AddWithValue("$data", recorrencia.DataEntrega);
        cmd.Parameters.AddWithValue("$hora", recorrencia.HoraEntrega);
        cmd.Parameters.AddWithValue("$valor", (double)recorrencia.Valor);
        cmd.Parameters.AddWithValue("$produtos", JsonSerializer.Serialize(recorrencia.Produtos));
        cmd.Parameters.AddWithValue("$status", recorrencia.Status.ToString());
        cmd.ExecuteNonQuery();
    }

    private static Recorrencia Map(SqliteDataReader reader)
    {
        var produtosJson = reader.IsDBNull(6) ? "[]" : reader.GetString(6);
        var produtos = JsonSerializer.Deserialize<List<string>>(produtosJson) ?? [];
        var statusRaw = reader.IsDBNull(7) ? nameof(StatusRecorrencia.Ativa) : reader.GetString(7);
        var status = Enum.TryParse<StatusRecorrencia>(statusRaw, ignoreCase: true, out var parsed)
            ? parsed
            : StatusRecorrencia.Ativa;

        return new Recorrencia
        {
            Id = reader.GetInt32(0),
            Cliente = reader.GetString(1),
            TipoCliente = reader.GetString(2),
            DataEntrega = reader.GetString(3),
            HoraEntrega = reader.GetString(4),
            Valor = Convert.ToDecimal(reader.GetDouble(5)),
            Produtos = produtos,
            Status = status
        };
    }
}
