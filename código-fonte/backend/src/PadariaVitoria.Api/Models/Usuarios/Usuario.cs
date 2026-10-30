namespace PadariaVitoria.Api.Models.Usuarios;

public sealed class Usuario
{
    public required string Login { get; init; }
    public required string Nome { get; init; }
    public required string Funcao { get; init; }
    public required string Perfil { get; init; }
    public required string Setor { get; init; }
    public required string Iniciais { get; init; }
    public required string RedirecionarPara { get; init; }
    public required string SenhaHash { get; init; }
}
