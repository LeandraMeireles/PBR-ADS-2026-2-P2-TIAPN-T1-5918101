using System.Globalization;
using System.Text.Json;
using Microsoft.Data.Sqlite;
using Microsoft.Extensions.Options;
using PadariaVitoria.Api.Configuration;

namespace PadariaVitoria.Api.Data;

public sealed class SqliteDatabase
{
    private readonly string _connectionString;
    private readonly IOptions<AutenticacaoOptions> _authOptions;
    private static readonly object InitLock = new();
    private bool _initialized;

    public SqliteDatabase(
        IConfiguration configuration,
        IHostEnvironment environment,
        IOptions<AutenticacaoOptions> authOptions)
    {
        _authOptions = authOptions;

        var configured = configuration.GetConnectionString("Sqlite");
        string dbPath;
        if (!string.IsNullOrWhiteSpace(configured))
        {
            dbPath = Path.IsPathRooted(configured)
                ? configured
                : Path.GetFullPath(Path.Combine(environment.ContentRootPath, configured));
        }
        else
        {
            // Salva por padrão em código-fonte/db/padaria_vitoria.db
            var dbDir = Path.GetFullPath(Path.Combine(environment.ContentRootPath, "..", "..", "..", "db"));
            Directory.CreateDirectory(dbDir);
            dbPath = Path.Combine(dbDir, "padaria_vitoria.db");
        }

        var parentDir = Path.GetDirectoryName(dbPath);
        if (!string.IsNullOrWhiteSpace(parentDir))
        {
            Directory.CreateDirectory(parentDir);
        }

        _connectionString = new SqliteConnectionStringBuilder
        {
            DataSource = dbPath,
            Mode = SqliteOpenMode.ReadWriteCreate,
            ForeignKeys = true
        }.ToString();

        EnsureInitialized();
    }

    public SqliteConnection CreateConnection()
    {
        var conn = new SqliteConnection(_connectionString);
        conn.Open();
        return conn;
    }

    private void EnsureInitialized()
    {
        if (_initialized) return;

        lock (InitLock)
        {
            if (_initialized) return;

            using var conn = CreateConnection();
            CreateTables(conn);
            SeedInitialData(conn);
            NormalizeBusinessRules(conn);
            _initialized = true;
        }
    }

    private static void CreateTables(SqliteConnection conn)
    {
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            CREATE TABLE IF NOT EXISTS produtos (
                codigo TEXT PRIMARY KEY,
                nome TEXT NOT NULL,
                preco REAL NOT NULL,
                unidade TEXT NOT NULL DEFAULT 'un',
                setor TEXT NOT NULL DEFAULT 'Padaria',
                img TEXT NOT NULL DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS usuarios (
                login TEXT PRIMARY KEY,
                nome TEXT NOT NULL,
                funcao TEXT NOT NULL,
                perfil TEXT NOT NULL,
                setor TEXT NOT NULL,
                iniciais TEXT NOT NULL,
                redirecionar_para TEXT NOT NULL,
                senha_hash TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS recorrencias (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cliente TEXT NOT NULL,
                tipo_cliente TEXT NOT NULL DEFAULT 'escola',
                data_entrega TEXT NOT NULL,
                hora_entrega TEXT NOT NULL,
                valor REAL NOT NULL DEFAULT 0,
                produtos_json TEXT NOT NULL DEFAULT '[]',
                status TEXT NOT NULL DEFAULT 'Ativa'
            );

            CREATE TABLE IF NOT EXISTS producao_pedidos (
                pedido_id INTEGER PRIMARY KEY,
                codigo TEXT NOT NULL,
                cliente TEXT NOT NULL,
                data_entrega TEXT NOT NULL,
                dia_entrega TEXT NOT NULL,
                hora_entrega TEXT NOT NULL,
                atrasado INTEGER NOT NULL DEFAULT 0,
                tipo TEXT NOT NULL DEFAULT 'Recorrente',
                sinal_pago REAL NOT NULL DEFAULT 0,
                ativo INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS producao_setores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pedido_id INTEGER NOT NULL,
                setor TEXT NOT NULL,
                itens TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'pendente',
                observacao_devolucao TEXT,
                UNIQUE(pedido_id, setor),
                FOREIGN KEY (pedido_id) REFERENCES producao_pedidos(pedido_id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS balcao_pedidos (
                id INTEGER PRIMARY KEY,
                codigo TEXT NOT NULL,
                cliente TEXT NOT NULL,
                data_entrega TEXT NOT NULL,
                hora_entrega TEXT NOT NULL,
                tipo TEXT NOT NULL,
                itens_json TEXT NOT NULL DEFAULT '[]',
                sinal_pago REAL NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'AguardandoMontagem',
                motivo_devolucao TEXT,
                setor_devolucao TEXT,
                data_liquidacao TEXT
            );

            CREATE TABLE IF NOT EXISTS pagamentos_pix (
                id INTEGER PRIMARY KEY,
                card_id TEXT NOT NULL UNIQUE,
                codigo_pedido TEXT NOT NULL,
                cliente TEXT NOT NULL,
                recorrente INTEGER NOT NULL DEFAULT 0,
                valor_sinal REAL NOT NULL,
                valor_total REAL NOT NULL,
                saldo_retirada REAL NOT NULL,
                data_entrega TEXT NOT NULL,
                hora_entrega TEXT NOT NULL,
                itens_json TEXT NOT NULL DEFAULT '[]',
                status TEXT NOT NULL DEFAULT 'Pendente'
            );

            CREATE TABLE IF NOT EXISTS faturamento_registros (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                empresa_key TEXT NOT NULL,
                empresa TEXT NOT NULL,
                data TEXT NOT NULL,
                produto TEXT NOT NULL,
                quantidade REAL NOT NULL,
                unidade TEXT NOT NULL,
                preco_unitario REAL NOT NULL,
                total REAL NOT NULL,
                setor TEXT NOT NULL DEFAULT 'Padaria'
            );
            """;
        cmd.ExecuteNonQuery();
    }

    private void SeedInitialData(SqliteConnection conn)
    {
        SeedUsuarios(conn);
        SeedProdutos(conn);
        SeedRecorrencias(conn);
        SeedProducao(conn);
        SeedBalcao(conn);
        SeedPix(conn);
        SeedFaturamento(conn);
    }

    private static long CountRows(SqliteConnection conn, string tableName)
    {
        using var cmd = conn.CreateCommand();
        cmd.CommandText = $"SELECT COUNT(*) FROM {tableName};";
        return Convert.ToInt64(cmd.ExecuteScalar(), CultureInfo.InvariantCulture);
    }

    private void SeedUsuarios(SqliteConnection conn)
    {
        if (CountRows(conn, "usuarios") > 0) return;

        foreach (var seed in _authOptions.Value.Usuarios)
        {
            using var cmd = conn.CreateCommand();
            cmd.CommandText = """
                INSERT OR IGNORE INTO usuarios (login, nome, funcao, perfil, setor, iniciais, redirecionar_para, senha_hash)
                VALUES ($login, $nome, $funcao, $perfil, $setor, $iniciais, $redir, $hash);
                """;
            cmd.Parameters.AddWithValue("$login", seed.Login.Trim().ToLowerInvariant());
            cmd.Parameters.AddWithValue("$nome", seed.Nome);
            cmd.Parameters.AddWithValue("$funcao", seed.Funcao);
            cmd.Parameters.AddWithValue("$perfil", seed.Perfil);
            cmd.Parameters.AddWithValue("$setor", seed.Setor);
            cmd.Parameters.AddWithValue("$iniciais", seed.Iniciais);
            cmd.Parameters.AddWithValue("$redir", seed.RedirecionarPara);
            cmd.Parameters.AddWithValue("$hash", BCrypt.Net.BCrypt.HashPassword(seed.Senha));
            cmd.ExecuteNonQuery();
        }
    }

    private static void SeedProdutos(SqliteConnection conn)
    {
        if (CountRows(conn, "produtos") > 0) return;

        var produtos = new[]
        {
            ("79",  "Pão Francês",        14.90m, "kg", "Padaria",     ""),
            ("105", "Croissant Manteiga",  6.50m, "un", "Padaria",     ""),
            ("112", "Pão de Queijo",       1.50m, "un", "Padaria",     ""),
            ("204", "Frios (Presunto)",   49.90m, "kg", "Salgados",    ""),
            ("210", "Quiche de Queijo",   12.00m, "un", "Salgados",    ""),
            ("302", "Bolo de Cenoura",    45.00m, "kg", "Confeitaria", ""),
            ("305", "Bolo de Chocolate",  48.00m, "un", "Confeitaria", ""),
            ("308", "Bolo de Fubá",       38.00m, "un", "Confeitaria", ""),
            ("315", "Sonho de Creme",      7.40m, "un", "Confeitaria", "")
        };

        foreach (var (codigo, nome, preco, unidade, setor, img) in produtos)
        {
            using var cmd = conn.CreateCommand();
            cmd.CommandText = """
                INSERT INTO produtos (codigo, nome, preco, unidade, setor, img)
                VALUES ($codigo, $nome, $preco, $unidade, $setor, $img);
                """;
            cmd.Parameters.AddWithValue("$codigo", codigo);
            cmd.Parameters.AddWithValue("$nome", nome);
            cmd.Parameters.AddWithValue("$preco", (double)preco);
            cmd.Parameters.AddWithValue("$unidade", unidade);
            cmd.Parameters.AddWithValue("$setor", setor);
            cmd.Parameters.AddWithValue("$img", img);
            cmd.ExecuteNonQuery();
        }
    }

    private static void SeedRecorrencias(SqliteConnection conn)
    {
        if (CountRows(conn, "recorrencias") > 0) return;

        var hoje = DateTime.Today.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture);

        InsertRecorrencia(conn, 1042, "Escola Proativa", "escola", hoje, "06:30", 269.00m,
            ["10x Pão Francês", "80x Pão de Queijo"], "Ativa");
        InsertRecorrencia(conn, 1046, "Escola Proativa", "escola", hoje, "06:30", 135.00m,
            ["10x Pão Francês", "80x Pão de Queijo"], "Cancelada");

        using var seqCmd = conn.CreateCommand();
        seqCmd.CommandText = "INSERT OR REPLACE INTO sqlite_sequence (name, seq) VALUES ('recorrencias', 1050);";
        seqCmd.ExecuteNonQuery();
    }

    private static void InsertRecorrencia(
        SqliteConnection conn, int id, string cliente, string tipo, string data,
        string hora, decimal valor, IReadOnlyList<string> produtos, string status)
    {
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO recorrencias (id, cliente, tipo_cliente, data_entrega, hora_entrega, valor, produtos_json, status)
            VALUES ($id, $cliente, $tipo, $data, $hora, $valor, $produtos, $status);
            """;
        cmd.Parameters.AddWithValue("$id", id);
        cmd.Parameters.AddWithValue("$cliente", cliente);
        cmd.Parameters.AddWithValue("$tipo", tipo);
        cmd.Parameters.AddWithValue("$data", data);
        cmd.Parameters.AddWithValue("$hora", hora);
        cmd.Parameters.AddWithValue("$valor", (double)valor);
        cmd.Parameters.AddWithValue("$produtos", JsonSerializer.Serialize(produtos));
        cmd.Parameters.AddWithValue("$status", status);
        cmd.ExecuteNonQuery();
    }

    private static void SeedProducao(SqliteConnection conn)
    {
        if (CountRows(conn, "producao_pedidos") > 0) return;

        var hoje = DateTime.Today;
        var amanha = hoje.AddDays(1);

        InsertProducao(conn, 1042, "PED-1042", "Escola Proativa",
            hoje.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture),
            DiaSemanaPt(hoje.DayOfWeek), "06:30", atrasado: false, "Recorrente", 0m,
            [("padaria", "10x Pão Francês")]);

        InsertProducao(conn, 1043, "PED-1043", "Empresa Diamante",
            hoje.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture),
            DiaSemanaPt(hoje.DayOfWeek), "05:00", atrasado: true, "Recorrente", 0m,
            [("salgados", "24x Quiche de Queijo"), ("confeitaria", "4x Bolo de Chocolate")]);

        InsertProducao(conn, 1045, "PED-1045", "Escola Proativa",
            amanha.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture),
            DiaSemanaPt(amanha.DayOfWeek), "06:30", atrasado: true, "Recorrente", 0m,
            [("padaria", "20x Pão Francês")]);
    }

    private static void InsertProducao(
        SqliteConnection conn, int pedidoId, string codigo, string cliente,
        string dataEntrega, string diaEntrega, string horaEntrega, bool atrasado,
        string tipo, decimal sinalPago, (string setor, string itens)[] setores)
    {
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO producao_pedidos (pedido_id, codigo, cliente, data_entrega, dia_entrega, hora_entrega, atrasado, tipo, sinal_pago, ativo)
            VALUES ($id, $codigo, $cliente, $data, $dia, $hora, $atrasado, $tipo, $sinal, 1);
            """;
        cmd.Parameters.AddWithValue("$id", pedidoId);
        cmd.Parameters.AddWithValue("$codigo", codigo);
        cmd.Parameters.AddWithValue("$cliente", cliente);
        cmd.Parameters.AddWithValue("$data", dataEntrega);
        cmd.Parameters.AddWithValue("$dia", diaEntrega);
        cmd.Parameters.AddWithValue("$hora", horaEntrega);
        cmd.Parameters.AddWithValue("$atrasado", atrasado ? 1 : 0);
        cmd.Parameters.AddWithValue("$tipo", tipo);
        cmd.Parameters.AddWithValue("$sinal", (double)sinalPago);
        cmd.ExecuteNonQuery();

        foreach (var (setor, itens) in setores)
        {
            using var scmd = conn.CreateCommand();
            scmd.CommandText = """
                INSERT INTO producao_setores (pedido_id, setor, itens, status, observacao_devolucao)
                VALUES ($id, $setor, $itens, 'pendente', NULL);
                """;
            scmd.Parameters.AddWithValue("$id", pedidoId);
            scmd.Parameters.AddWithValue("$setor", setor);
            scmd.Parameters.AddWithValue("$itens", itens);
            scmd.ExecuteNonQuery();
        }
    }

    private static void SeedBalcao(SqliteConnection conn)
    {
        if (CountRows(conn, "balcao_pedidos") > 0) return;

        var hoje = DateTime.Today;
        var amanha = hoje.AddDays(1);

        // Fila ativa (AguardandoMontagem) com datas e horários diferentes para validar ordenação cronológica
        InsertBalcao(conn, 1040, "PED-1040", "Empresa Diamante",
            hoje.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture), "06:00",
            "Recorrente (mensal)", 0m, "AguardandoMontagem", null,
            [
                new { nome = "Pão Francês", tipo = "weight", preco = 14.90m, peso = 0m, quantidade = 1, total = 0m },
                new { nome = "Bolo de Fubá", tipo = "unit", preco = 38.00m, peso = (decimal?)null, quantidade = 2, total = 76.00m }
            ]);

        InsertBalcao(conn, 1039, "PED-1039", "Escola Proativa",
            amanha.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture), "07:30",
            "Recorrente (mensal)", 0m, "AguardandoMontagem", null,
            [
                new { nome = "Pão Francês", tipo = "weight", preco = 14.90m, peso = 0m, quantidade = 1, total = 0m },
                new { nome = "Pão de Queijo", tipo = "unit", preco = 1.50m, peso = (decimal?)null, quantidade = 80, total = 120.00m }
            ]);

        // Pedidos já liquidados distribuídos em diferentes períodos para Relatórios e Dashboard
        InsertBalcao(conn, 1038, "PED-1038", "Escola Proativa",
            hoje.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture), "06:30",
            "Recorrente (mensal)", 108.00m, "Liquidado", hoje.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            [
                new { nome = "Quiche de Queijo", tipo = "unit", preco = 12.00m, peso = (decimal?)null, quantidade = 9, total = 108.00m }
            ]);

        var d3 = hoje.AddDays(-3);
        InsertBalcao(conn, 1037, "PED-1037", "Empresa Diamante",
            d3.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture), "07:00",
            "Recorrente (mensal)", 288.00m, "Liquidado", d3.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            [
                new { nome = "Quiche de Queijo", tipo = "unit", preco = 12.00m, peso = (decimal?)null, quantidade = 24, total = 288.00m }
            ]);

        var d10 = hoje.AddDays(-10);
        InsertBalcao(conn, 1036, "PED-1036", "Maria Silva (Avulso)",
            d10.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture), "09:00",
            "Avulso", 96.00m, "Liquidado", d10.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            [
                new { nome = "Bolo de Chocolate", tipo = "unit", preco = 48.00m, peso = (decimal?)null, quantidade = 2, total = 96.00m }
            ]);

        var d22 = hoje.AddDays(-22);
        InsertBalcao(conn, 1035, "PED-1035", "Escola Proativa",
            d22.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture), "06:30",
            "Recorrente (mensal)", 149.00m, "Liquidado", d22.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            [
                new { nome = "Pão Francês", tipo = "weight", preco = 14.90m, peso = 10m, quantidade = 1, total = 149.00m }
            ]);

        var d40 = hoje.AddDays(-40);
        InsertBalcao(conn, 1034, "PED-1034", "Empresa Diamante",
            d40.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture), "08:00",
            "Recorrente (mensal)", 192.00m, "Liquidado", d40.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            [
                new { nome = "Bolo de Chocolate", tipo = "unit", preco = 48.00m, peso = (decimal?)null, quantidade = 4, total = 192.00m }
            ]);
    }

    private static void InsertBalcao(
        SqliteConnection conn, int id, string codigo, string cliente,
        string dataEntrega, string horaEntrega, string tipo, decimal sinalPago,
        string status, string? dataLiquidacao, IReadOnlyList<object> itens)
    {
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO balcao_pedidos (id, codigo, cliente, data_entrega, hora_entrega, tipo, itens_json, sinal_pago, status, data_liquidacao)
            VALUES ($id, $codigo, $cliente, $data, $hora, $tipo, $itens, $sinal, $status, $dataLiq);
            """;
        cmd.Parameters.AddWithValue("$id", id);
        cmd.Parameters.AddWithValue("$codigo", codigo);
        cmd.Parameters.AddWithValue("$cliente", cliente);
        cmd.Parameters.AddWithValue("$data", dataEntrega);
        cmd.Parameters.AddWithValue("$hora", horaEntrega);
        cmd.Parameters.AddWithValue("$tipo", tipo);
        cmd.Parameters.AddWithValue("$itens", JsonSerializer.Serialize(itens));
        cmd.Parameters.AddWithValue("$sinal", (double)sinalPago);
        cmd.Parameters.AddWithValue("$status", status);
        cmd.Parameters.AddWithValue("$dataLiq", (object?)dataLiquidacao ?? DBNull.Value);
        cmd.ExecuteNonQuery();
    }

    private static void SeedPix(SqliteConnection conn)
    {
        if (CountRows(conn, "pagamentos_pix") > 0) return;

        var hoje = DateTime.Today.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture);

        // Regra de negócio: apenas pedidos avulsos exigem sinal PIX.
        // Empresas em recorrência possuem contrato de faturamento mensal e não passam pela aprovação PIX.
        InsertPix(conn, 1044, "pixCard1044", "PED-1044", "Maria Silva (Avulso)", false,
            29.30m, 58.60m, 29.30m, hoje, "08:00",
            ["6x Croissant Manteiga", "4x Sonho de Creme"]);
    }

    private static void InsertPix(
        SqliteConnection conn, int id, string cardId, string codigoPedido, string cliente,
        bool recorrente, decimal sinal, decimal total, decimal saldo,
        string dataEntrega, string horaEntrega, IReadOnlyList<string> itens)
    {
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO pagamentos_pix (id, card_id, codigo_pedido, cliente, recorrente, valor_sinal, valor_total, saldo_retirada, data_entrega, hora_entrega, itens_json, status)
            VALUES ($id, $cardId, $cod, $cliente, $rec, $sinal, $total, $saldo, $data, $hora, $itens, 'Pendente');
            """;
        cmd.Parameters.AddWithValue("$id", id);
        cmd.Parameters.AddWithValue("$cardId", cardId);
        cmd.Parameters.AddWithValue("$cod", codigoPedido);
        cmd.Parameters.AddWithValue("$cliente", cliente);
        cmd.Parameters.AddWithValue("$rec", recorrente ? 1 : 0);
        cmd.Parameters.AddWithValue("$sinal", (double)sinal);
        cmd.Parameters.AddWithValue("$total", (double)total);
        cmd.Parameters.AddWithValue("$saldo", (double)saldo);
        cmd.Parameters.AddWithValue("$data", dataEntrega);
        cmd.Parameters.AddWithValue("$hora", horaEntrega);
        cmd.Parameters.AddWithValue("$itens", JsonSerializer.Serialize(itens));
        cmd.ExecuteNonQuery();
    }

    private static void SeedFaturamento(SqliteConnection conn)
    {
        if (CountRows(conn, "faturamento_registros") > 0) return;

        var hoje = DateTime.Today;
        var registros = new[]
        {
            ("proativa", "Escola Proativa",  hoje.ToString("yyyy-MM-dd"),              "Quiche de Queijo",   9m,  "un", 12.00m, 108.00m, "Salgados"),
            ("diamante", "Empresa Diamante", hoje.AddDays(-3).ToString("yyyy-MM-dd"),  "Quiche de Queijo",  24m,  "un", 12.00m, 288.00m, "Salgados"),
            ("avulso",   "Pedidos Avulsos",  hoje.AddDays(-10).ToString("yyyy-MM-dd"), "Bolo de Chocolate",  2m,  "un", 48.00m,  96.00m, "Confeitaria"),
            ("proativa", "Escola Proativa",  hoje.AddDays(-22).ToString("yyyy-MM-dd"), "Pão Francês",       10m,  "kg", 14.90m, 149.00m, "Padaria"),
            ("diamante", "Empresa Diamante", hoje.AddDays(-40).ToString("yyyy-MM-dd"), "Bolo de Chocolate",  4m,  "un", 48.00m, 192.00m, "Confeitaria")
        };

        foreach (var (key, empresa, data, prod, qtd, un, preco, total, setor) in registros)
        {
            using var cmd = conn.CreateCommand();
            cmd.CommandText = """
                INSERT INTO faturamento_registros (empresa_key, empresa, data, produto, quantidade, unidade, preco_unitario, total, setor)
                VALUES ($key, $emp, $data, $prod, $qtd, $un, $preco, $total, $setor);
                """;
            cmd.Parameters.AddWithValue("$key", key);
            cmd.Parameters.AddWithValue("$emp", empresa);
            cmd.Parameters.AddWithValue("$data", data);
            cmd.Parameters.AddWithValue("$prod", prod);
            cmd.Parameters.AddWithValue("$qtd", (double)qtd);
            cmd.Parameters.AddWithValue("$un", un);
            cmd.Parameters.AddWithValue("$preco", (double)preco);
            cmd.Parameters.AddWithValue("$total", (double)total);
            cmd.Parameters.AddWithValue("$setor", setor);
            cmd.ExecuteNonQuery();
        }
    }

    private static void NormalizeBusinessRules(SqliteConnection conn)
    {
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            DELETE FROM pagamentos_pix WHERE recorrente = 1;

            UPDATE faturamento_registros
            SET empresa_key = 'avulso', empresa = 'Pedidos Avulsos'
            WHERE LOWER(empresa_key) = 'avulso' OR LOWER(empresa) LIKE '%avulso%';
            """;
        cmd.ExecuteNonQuery();
    }

    public static string DiaSemanaPt(DayOfWeek dow) => dow switch
    {
        DayOfWeek.Monday => "Seg",
        DayOfWeek.Tuesday => "Ter",
        DayOfWeek.Wednesday => "Qua",
        DayOfWeek.Thursday => "Qui",
        DayOfWeek.Friday => "Sex",
        DayOfWeek.Saturday => "Sáb",
        DayOfWeek.Sunday => "Dom",
        _ => "Seg"
    };

    public static string DiaSemanaFromBrDate(string dataBr)
    {
        if (DateTime.TryParseExact(dataBr, "dd/MM/yyyy", CultureInfo.InvariantCulture, DateTimeStyles.None, out var dt))
        {
            return DiaSemanaPt(dt.DayOfWeek);
        }
        return DiaSemanaPt(DateTime.Today.DayOfWeek);
    }
}
