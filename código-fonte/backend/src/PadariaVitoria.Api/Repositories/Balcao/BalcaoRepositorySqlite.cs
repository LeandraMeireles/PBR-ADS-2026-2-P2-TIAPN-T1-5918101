using System.Globalization;
using System.Text.Json;
using Microsoft.Data.Sqlite;
using PadariaVitoria.Api.Data;
using PadariaVitoria.Api.Models.Balcao;

namespace PadariaVitoria.Api.Repositories.Balcao;

public sealed class BalcaoRepositorySqlite(SqliteDatabase db) : IBalcaoRepository
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public IReadOnlyList<PedidoBalcao> Listar()
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT id, codigo, cliente, data_entrega, hora_entrega, tipo, itens_json, sinal_pago, status, motivo_devolucao, setor_devolucao, data_liquidacao
            FROM balcao_pedidos;
            """;

        var lista = new List<PedidoBalcao>();
        using var reader = cmd.ExecuteReader();
        while (reader.Read())
        {
            lista.Add(Map(reader));
        }

        // Ordena por data de entrega e depois horário (quem sai primeiro fica no topo)
        return lista
            .OrderBy(p => ParseEntregaDateTime(p.DataEntrega, p.HoraEntrega))
            .ThenBy(p => p.Id)
            .ToList();
    }

    public PedidoBalcao? ObterPorId(int pedidoId)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT id, codigo, cliente, data_entrega, hora_entrega, tipo, itens_json, sinal_pago, status, motivo_devolucao, setor_devolucao, data_liquidacao
            FROM balcao_pedidos
            WHERE id = $id
            LIMIT 1;
            """;
        cmd.Parameters.AddWithValue("$id", pedidoId);

        using var reader = cmd.ExecuteReader();
        return reader.Read() ? Map(reader) : null;
    }

    public void Salvar(PedidoBalcao pedido)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO balcao_pedidos (id, codigo, cliente, data_entrega, hora_entrega, tipo, itens_json, sinal_pago, status, motivo_devolucao, setor_devolucao, data_liquidacao)
            VALUES ($id, $codigo, $cliente, $data, $hora, $tipo, $itens, $sinal, $status, $motivo, $setor, $dataLiq)
            ON CONFLICT(id) DO UPDATE SET
                codigo = excluded.codigo,
                cliente = excluded.cliente,
                data_entrega = excluded.data_entrega,
                hora_entrega = excluded.hora_entrega,
                tipo = excluded.tipo,
                itens_json = excluded.itens_json,
                sinal_pago = excluded.sinal_pago,
                status = excluded.status,
                motivo_devolucao = excluded.motivo_devolucao,
                setor_devolucao = excluded.setor_devolucao,
                data_liquidacao = excluded.data_liquidacao;
            """;
        cmd.Parameters.AddWithValue("$id", pedido.Id);
        cmd.Parameters.AddWithValue("$codigo", pedido.Codigo);
        cmd.Parameters.AddWithValue("$cliente", pedido.Cliente);
        cmd.Parameters.AddWithValue("$data", pedido.DataEntrega);
        cmd.Parameters.AddWithValue("$hora", pedido.HoraEntrega);
        cmd.Parameters.AddWithValue("$tipo", pedido.Tipo);
        cmd.Parameters.AddWithValue("$itens", JsonSerializer.Serialize(pedido.Itens, JsonOptions));
        cmd.Parameters.AddWithValue("$sinal", (double)pedido.SinalPago);
        cmd.Parameters.AddWithValue("$status", pedido.Status.ToString());
        cmd.Parameters.AddWithValue("$motivo", (object?)pedido.MotivoDevolucao ?? DBNull.Value);
        cmd.Parameters.AddWithValue("$setor", (object?)pedido.SetorDevolucao ?? DBNull.Value);
        cmd.Parameters.AddWithValue("$dataLiq", (object?)pedido.DataLiquidacao ?? DBNull.Value);
        cmd.ExecuteNonQuery();
    }

    public void Atualizar(PedidoBalcao pedido)
        => Salvar(pedido);

    private static DateTime ParseEntregaDateTime(string dataBr, string hora)
    {
        var data = DateTime.TryParseExact(dataBr?.Trim(), "dd/MM/yyyy", CultureInfo.InvariantCulture, DateTimeStyles.None, out var d)
            ? d
            : DateTime.MaxValue.Date;

        var time = TimeSpan.TryParse(hora?.Trim(), CultureInfo.InvariantCulture, out var t)
            ? t
            : TimeSpan.Zero;

        return data == DateTime.MaxValue.Date ? DateTime.MaxValue : data.Add(time);
    }

    private static PedidoBalcao Map(SqliteDataReader reader)
    {
        var itensJson = reader.IsDBNull(6) ? "[]" : reader.GetString(6);
        var itens = JsonSerializer.Deserialize<List<ItemBalcao>>(itensJson, JsonOptions) ?? [];
        var statusRaw = reader.IsDBNull(8) ? nameof(StatusPedidoBalcao.AguardandoMontagem) : reader.GetString(8);
        var status = Enum.TryParse<StatusPedidoBalcao>(statusRaw, ignoreCase: true, out var parsed)
            ? parsed
            : StatusPedidoBalcao.AguardandoMontagem;

        return new PedidoBalcao
        {
            Id = reader.GetInt32(0),
            Codigo = reader.GetString(1),
            Cliente = reader.GetString(2),
            DataEntrega = reader.GetString(3),
            HoraEntrega = reader.GetString(4),
            Tipo = reader.GetString(5),
            Itens = itens,
            SinalPago = Convert.ToDecimal(reader.GetDouble(7)),
            Status = status,
            MotivoDevolucao = reader.IsDBNull(9) ? null : reader.GetString(9),
            SetorDevolucao = reader.IsDBNull(10) ? null : reader.GetString(10),
            DataLiquidacao = reader.IsDBNull(11) ? null : reader.GetString(11)
        };
    }
}
