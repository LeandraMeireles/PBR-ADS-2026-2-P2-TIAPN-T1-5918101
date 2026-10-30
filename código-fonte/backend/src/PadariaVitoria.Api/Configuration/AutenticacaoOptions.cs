namespace PadariaVitoria.Api.Configuration;

public sealed class AutenticacaoOptions
{
    public const string SectionName = "Autenticacao";

    public List<UsuarioSeed> Usuarios { get; set; } = [];
}

public sealed class UsuarioSeed
{
    public string Login { get; set; } = string.Empty;
    public string Senha { get; set; } = string.Empty;
    public string Nome { get; set; } = string.Empty;
    public string Funcao { get; set; } = string.Empty;
    public string Perfil { get; set; } = string.Empty;
    public string Setor { get; set; } = string.Empty;
    public string Iniciais { get; set; } = string.Empty;
    public string RedirecionarPara { get; set; } = string.Empty;
}
