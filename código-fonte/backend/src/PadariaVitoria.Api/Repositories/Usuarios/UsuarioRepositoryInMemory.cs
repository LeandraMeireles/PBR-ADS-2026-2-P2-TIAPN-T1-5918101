using Microsoft.Extensions.Options;
using PadariaVitoria.Api.Configuration;
using PadariaVitoria.Api.Models.Usuarios;

namespace PadariaVitoria.Api.Repositories.Usuarios;

// Armazena os usuários fixos em memória. As senhas do appsettings são
// convertidas para hash BCrypt na inicialização (nunca ficam em texto puro em memória).
public sealed class UsuarioRepositoryInMemory : IUsuarioRepository
{
    private readonly Dictionary<string, Usuario> _usuarios;

    public UsuarioRepositoryInMemory(IOptions<AutenticacaoOptions> options)
    {
        _usuarios = options.Value.Usuarios.ToDictionary(
            seed => seed.Login.Trim().ToLowerInvariant(),
            seed => new Usuario
            {
                Login = seed.Login.Trim().ToLowerInvariant(),
                Nome = seed.Nome,
                Funcao = seed.Funcao,
                Perfil = seed.Perfil,
                Setor = seed.Setor,
                Iniciais = seed.Iniciais,
                RedirecionarPara = seed.RedirecionarPara,
                SenhaHash = BCrypt.Net.BCrypt.HashPassword(seed.Senha)
            });
    }

    public Usuario? ObterPorLogin(string login)
        => _usuarios.GetValueOrDefault(login.Trim().ToLowerInvariant());
}
