using System.Text.Json;
using Microsoft.Data.Sqlite;
using PadariaVitoria.Api.Data;
using PadariaVitoria.Api.Models.Financeiro;

namespace PadariaVitoria.Api.Repositories.Financeiro;

public sealed class FinanceiroRepositorySqlite(SqliteDatabase db) : IFinanceiroRepository
{
    public IReadOnlyList<PagamentoPix> ListarPix()
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT id, card_id, codigo_pedido, cliente, recorrente, valor_sinal, valor_total, saldo_retirada, data_entrega, hora_entrega, itens_json, status
            FROM pagamentos_pix
            ORDER BY hora_entrega, id;
            """;

        var lista = new List<PagamentoPix>();
        using var reader = cmd.ExecuteReader();
        while (reader.Read())
        {
            lista.Add(MapPix(reader));
        }
        return lista;
    }

    public PagamentoPix? ObterPix(string cardId)
    {
        var chave = cardId.Trim();
        return ListarPix().FirstOrDefault(p =>
            string.Equals(p.CardId, chave, StringComparison.OrdinalIgnoreCase)
            || p.Id.ToString() == chave
            || $"pixCard{p.Id}".Equals(chave, StringComparison.OrdinalIgnoreCase));
    }

    public void AtualizarPix(PagamentoPix pagamento)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            UPDATE pagamentos_pix
            SET status = $status
            WHERE id = $id;
            """;
        cmd.Parameters.AddWithValue("$id", pagamento.Id);
        cmd.Parameters.AddWithValue("$status", pagamento.Status.ToString());
        cmd.ExecuteNonQuery();
    }

    public IReadOnlyList<RegistroFaturamento> ListarFaturamento()
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT empresa_key, empresa, data, produto, quantidade, unidade, preco_unitario, total, setor
            FROM faturamento_registros
            ORDER BY data DESC, id DESC;
            """;

        var lista = new List<RegistroFaturamento>();
        using var reader = cmd.ExecuteReader();
        while (reader.Read())
        {
            lista.Add(new RegistroFaturamento
            {
                EmpresaKey = reader.GetString(0),
                Empresa = reader.GetString(1),
                Data = reader.GetString(2),
                Produto = reader.GetString(3),
                Quantidade = Convert.ToDecimal(reader.GetDouble(4)),
                Unidade = reader.GetString(5),
                PrecoUnitario = Convert.ToDecimal(reader.GetDouble(6)),
                Total = Convert.ToDecimal(reader.GetDouble(7)),
                Setor = reader.IsDBNull(8) ? "Padaria" : reader.GetString(8)
            });
        }
        return lista;
    }

    public void AdicionarFaturamento(IEnumerable<RegistroFaturamento> registros)
    {
        using var conn = db.CreateConnection();
        using var tx = conn.BeginTransaction();

        foreach (var r in registros)
        {
            using var cmd = conn.CreateCommand();
            cmd.Transaction = tx;
            cmd.CommandText = """
                INSERT INTO faturamento_registros (empresa_key, empresa, data, produto, quantidade, unidade, preco_unitario, total, setor)
                VALUES ($key, $emp, $data, $prod, $qtd, $un, $preco, $total, $setor);
                """;
            cmd.Parameters.AddWithValue("$key", r.EmpresaKey);
            cmd.Parameters.AddWithValue("$emp", r.Empresa);
            cmd.Parameters.AddWithValue("$data", r.Data);
            cmd.Parameters.AddWithValue("$prod", r.Produto);
            cmd.Parameters.AddWithValue("$qtd", (double)r.Quantidade);
            cmd.Parameters.AddWithValue("$un", r.Unidade);
            cmd.Parameters.AddWithValue("$preco", (double)r.PrecoUnitario);
            cmd.Parameters.AddWithValue("$total", (double)r.Total);
            cmd.Parameters.AddWithValue("$setor", r.Setor);
            cmd.ExecuteNonQuery();
        }

        tx.Commit();
    }

    private static PagamentoPix MapPix(SqliteDataReader reader)
    {
        var itensJson = reader.IsDBNull(10) ? "[]" : reader.GetString(10);
        var itens = JsonSerializer.Deserialize<List<string>>(itensJson) ?? [];
        var statusRaw = reader.IsDBNull(11) ? nameof(StatusPix.Pendente) : reader.GetString(11);
        var status = Enum.TryParse<StatusPix>(statusRaw, ignoreCase: true, out var parsed)
            ? parsed
            : StatusPix.Pendente;

        return new PagamentoPix
        {
            Id = reader.GetInt32(0),
            CardId = reader.GetString(1),
            CodigoPedido = reader.GetString(2),
            Cliente = reader.GetString(3),
            Recorrente = reader.GetInt32(4) == 1,
            ValorSinal = Convert.ToDecimal(reader.GetDouble(5)),
            ValorTotal = Convert.ToDecimal(reader.GetDouble(6)),
            SaldoRetirada = Convert.ToDecimal(reader.GetDouble(7)),
            DataEntrega = reader.GetString(8),
            HoraEntrega = reader.GetString(9),
            Itens = itens,
            Status = status
        };
    }
}
