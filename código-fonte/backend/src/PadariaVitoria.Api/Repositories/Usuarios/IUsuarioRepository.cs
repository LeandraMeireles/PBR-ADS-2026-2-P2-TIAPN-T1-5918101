using PadariaVitoria.Api.Models.Usuarios;

namespace PadariaVitoria.Api.Repositories.Usuarios;

public interface IUsuarioRepository
{
    Usuario? ObterPorLogin(string login);
}
