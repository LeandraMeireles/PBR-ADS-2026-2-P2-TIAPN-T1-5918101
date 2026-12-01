namespace PadariaVitoria.Api.DTOs.Auth;

public sealed class LoginResponse
{
    public required string Token { get; init; }
    public required DateTimeOffset ExpiraEm { get; init; }
    public required string Login { get; init; }
    public required string Nome { get; init; }
    public required string Funcao { get; init; }
    public required string Perfil { get; init; }
    public required string Setor { get; init; }
    public required string Iniciais { get; init; }
    public required string RedirecionarPara { get; init; }
}
