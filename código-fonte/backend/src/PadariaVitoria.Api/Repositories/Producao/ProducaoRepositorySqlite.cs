using Microsoft.Data.Sqlite;
using PadariaVitoria.Api.Data;
using PadariaVitoria.Api.Models.Producao;
using PadariaVitoria.Api.Services.Producao;

namespace PadariaVitoria.Api.Repositories.Producao;

public sealed class ProducaoRepositorySqlite(SqliteDatabase db) : IProducaoRepository
{
    public IReadOnlyList<PedidoProducao> Listar()
        => CarregarPedidos(apenasAtivos: true);

    public IReadOnlyList<PedidoProducao> ListarTodos()
        => CarregarPedidos(apenasAtivos: false);

    public PedidoProducao? ObterPorId(int pedidoId)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT pedido_id, codigo, cliente, data_entrega, dia_entrega, hora_entrega, atrasado, tipo, sinal_pago, ativo
            FROM producao_pedidos
            WHERE pedido_id = $id
            LIMIT 1;
            """;
        cmd.Parameters.AddWithValue("$id", pedidoId);

        using var reader = cmd.ExecuteReader();
        if (!reader.Read())
        {
            return null;
        }

        var pedido = MapPedido(reader);
        pedido.Setores = CarregarSetores(conn, pedido.PedidoId);
        return pedido;
    }

    public void Salvar(PedidoProducao pedido)
    {
        using var conn = db.CreateConnection();
        using var tx = conn.BeginTransaction();

        UpsertPedido(conn, tx, pedido);
        SubstituirSetores(conn, tx, pedido.PedidoId, pedido.Setores);

        tx.Commit();
    }

    public void Atualizar(PedidoProducao pedido)
        => Salvar(pedido);

    public void DefinirAtivo(int pedidoId, bool ativo)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE producao_pedidos SET ativo = $ativo WHERE pedido_id = $id;";
        cmd.Parameters.AddWithValue("$ativo", ativo ? 1 : 0);
        cmd.Parameters.AddWithValue("$id", pedidoId);
        cmd.ExecuteNonQuery();
    }

    private List<PedidoProducao> CarregarPedidos(bool apenasAtivos)
    {
        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = apenasAtivos
            ? """
              SELECT pedido_id, codigo, cliente, data_entrega, dia_entrega, hora_entrega, atrasado, tipo, sinal_pago, ativo
              FROM producao_pedidos
              WHERE ativo = 1
              ORDER BY pedido_id;
              """
            : """
              SELECT pedido_id, codigo, cliente, data_entrega, dia_entrega, hora_entrega, atrasado, tipo, sinal_pago, ativo
              FROM producao_pedidos
              ORDER BY pedido_id;
              """;

        var pedidos = new List<PedidoProducao>();
        using (var reader = cmd.ExecuteReader())
        {
            while (reader.Read())
            {
                pedidos.Add(MapPedido(reader));
            }
        }

        foreach (var pedido in pedidos)
        {
            pedido.Setores = CarregarSetores(conn, pedido.PedidoId);
        }

        return pedidos;
    }

    private static List<SetorProducao> CarregarSetores(SqliteConnection conn, int pedidoId)
    {
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT setor, itens, status, observacao_devolucao
            FROM producao_setores
            WHERE pedido_id = $id
            ORDER BY id;
            """;
        cmd.Parameters.AddWithValue("$id", pedidoId);

        var setores = new List<SetorProducao>();
        using var reader = cmd.ExecuteReader();
        while (reader.Read())
        {
            var statusRaw = reader.GetString(2);
            StatusProducaoMapper.TentarConverter(statusRaw, out var status);
            setores.Add(new SetorProducao
            {
                Setor = reader.GetString(0),
                Itens = reader.GetString(1),
                Status = status,
                ObservacaoDevolucao = reader.IsDBNull(3) ? null : reader.GetString(3)
            });
        }
        return setores;
    }

    private static void UpsertPedido(SqliteConnection conn, SqliteTransaction tx, PedidoProducao pedido)
    {
        using var cmd = conn.CreateCommand();
        cmd.Transaction = tx;
        cmd.CommandText = """
            INSERT INTO producao_pedidos (pedido_id, codigo, cliente, data_entrega, dia_entrega, hora_entrega, atrasado, tipo, sinal_pago, ativo)
            VALUES ($id, $codigo, $cliente, $data, $dia, $hora, $atrasado, $tipo, $sinal, $ativo)
            ON CONFLICT(pedido_id) DO UPDATE SET
                codigo = excluded.codigo,
                cliente = excluded.cliente,
                data_entrega = excluded.data_entrega,
                dia_entrega = excluded.dia_entrega,
                hora_entrega = excluded.hora_entrega,
                atrasado = excluded.atrasado,
                tipo = excluded.tipo,
                sinal_pago = excluded.sinal_pago,
                ativo = excluded.ativo;
            """;
        cmd.Parameters.AddWithValue("$id", pedido.PedidoId);
        cmd.Parameters.AddWithValue("$codigo", pedido.Codigo);
        cmd.Parameters.AddWithValue("$cliente", pedido.Cliente);
        cmd.Parameters.AddWithValue("$data", pedido.DataEntrega);
        cmd.Parameters.AddWithValue("$dia", pedido.DiaEntrega);
        cmd.Parameters.AddWithValue("$hora", pedido.HoraEntrega);
        cmd.Parameters.AddWithValue("$atrasado", pedido.Atrasado ? 1 : 0);
        cmd.Parameters.AddWithValue("$tipo", pedido.Tipo);
        cmd.Parameters.AddWithValue("$sinal", (double)pedido.SinalPago);
        cmd.Parameters.AddWithValue("$ativo", pedido.Ativo ? 1 : 0);
        cmd.ExecuteNonQuery();
    }

    private static void SubstituirSetores(
        SqliteConnection conn,
        SqliteTransaction tx,
        int pedidoId,
        IReadOnlyList<SetorProducao> setores)
    {
        using (var del = conn.CreateCommand())
        {
            del.Transaction = tx;
            del.CommandText = "DELETE FROM producao_setores WHERE pedido_id = $id;";
            del.Parameters.AddWithValue("$id", pedidoId);
            del.ExecuteNonQuery();
        }

        foreach (var s in setores)
        {
            using var ins = conn.CreateCommand();
            ins.Transaction = tx;
            ins.CommandText = """
                INSERT INTO producao_setores (pedido_id, setor, itens, status, observacao_devolucao)
                VALUES ($id, $setor, $itens, $status, $obs);
                """;
            ins.Parameters.AddWithValue("$id", pedidoId);
            ins.Parameters.AddWithValue("$setor", s.Setor.Trim().ToLowerInvariant());
            ins.Parameters.AddWithValue("$itens", s.Itens);
            ins.Parameters.AddWithValue("$status", StatusProducaoMapper.ParaTexto(s.Status));
            ins.Parameters.AddWithValue("$obs", (object?)s.ObservacaoDevolucao ?? DBNull.Value);
            ins.ExecuteNonQuery();
        }
    }

    private static PedidoProducao MapPedido(SqliteDataReader reader) => new()
    {
        PedidoId = reader.GetInt32(0),
        Codigo = reader.GetString(1),
        Cliente = reader.GetString(2),
        DataEntrega = reader.GetString(3),
        DiaEntrega = reader.GetString(4),
        HoraEntrega = reader.GetString(5),
        Atrasado = reader.GetInt32(6) == 1,
        Tipo = reader.GetString(7),
        SinalPago = Convert.ToDecimal(reader.GetDouble(8)),
        Ativo = reader.GetInt32(9) == 1
    };
}
