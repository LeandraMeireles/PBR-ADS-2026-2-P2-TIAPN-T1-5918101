using PadariaVitoria.Api.Models.Usuarios;

namespace PadariaVitoria.Api.Services.Auth;

public interface ITokenService
{
    TokenGerado Gerar(Usuario usuario);
}

public sealed record TokenGerado(string Token, DateTimeOffset ExpiraEm);
