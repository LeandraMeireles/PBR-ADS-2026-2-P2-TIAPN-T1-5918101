namespace PadariaVitoria.Api.Authorization;

public static class Perfis
{
    public const string Gerencia = "Gerencia";
    public const string Producao = "Producao";
    public const string Balcao = "Balcao";

    public const string ProducaoOuGerencia = $"{Producao},{Gerencia}";
    public const string BalcaoOuGerencia = $"{Balcao},{Gerencia}";
}
