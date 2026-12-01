using PadariaVitoria.Api.Data;
using PadariaVitoria.Api.Models.Usuarios;

namespace PadariaVitoria.Api.Repositories.Usuarios;

public sealed class UsuarioRepositorySqlite(SqliteDatabase db) : IUsuarioRepository
{
    public Usuario? ObterPorLogin(string login)
    {
        var normalized = login.Trim().ToLowerInvariant();
        if (string.IsNullOrEmpty(normalized))
        {
            return null;
        }

        using var conn = db.CreateConnection();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT login, nome, funcao, perfil, setor, iniciais, redirecionar_para, senha_hash
            FROM usuarios
            WHERE login = $login
            LIMIT 1;
            """;
        cmd.Parameters.AddWithValue("$login", normalized);

        using var reader = cmd.ExecuteReader();
        if (!reader.Read())
        {
            return null;
        }

        return new Usuario
        {
            Login = reader.GetString(0),
            Nome = reader.GetString(1),
            Funcao = reader.GetString(2),
            Perfil = reader.GetString(3),
            Setor = reader.GetString(4),
            Iniciais = reader.GetString(5),
            RedirecionarPara = reader.GetString(6),
            SenhaHash = reader.GetString(7)
        };
    }
}
