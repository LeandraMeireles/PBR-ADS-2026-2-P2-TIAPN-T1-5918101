using PadariaVitoria.Api.DTOs.Auth;
using PadariaVitoria.Api.Repositories.Usuarios;

namespace PadariaVitoria.Api.Services.Auth;

public sealed class AuthService(IUsuarioRepository usuarios, ITokenService tokens) : IAuthService
{
    public LoginResponse? Autenticar(LoginRequest request)
    {
        var usuario = usuarios.ObterPorLogin(request.Username ?? string.Empty);
        if (usuario is null)
        {
            return null;
        }

        if (!BCrypt.Net.BCrypt.Verify(request.Password ?? string.Empty, usuario.SenhaHash))
        {
            return null;
        }

        var token = tokens.Gerar(usuario);
        return new LoginResponse
        {
            Token = token.Token,
            ExpiraEm = token.ExpiraEm,
            Login = usuario.Login,
            Nome = usuario.Nome,
            Funcao = usuario.Funcao,
            Perfil = usuario.Perfil,
            Setor = usuario.Setor,
            Iniciais = usuario.Iniciais,
            RedirecionarPara = usuario.RedirecionarPara
        };
    }
}
