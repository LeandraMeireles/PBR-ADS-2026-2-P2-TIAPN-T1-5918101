using PadariaVitoria.Api.Models.Producao;

namespace PadariaVitoria.Api.Services.Producao;

// Converte entre o status textual usado pelo front (pendente/preparo/concluido) e o enum.
public static class StatusProducaoMapper
{
    public static bool TentarConverter(string? texto, out StatusProducao status)
    {
        switch (texto?.Trim().ToLowerInvariant())
        {
            case "pendente":
                status = StatusProducao.Pendente;
                return true;
            case "preparo":
            case "em preparo":
            case "em_preparo":
                status = StatusProducao.EmPreparo;
                return true;
            case "concluido":
            case "concluído":
                status = StatusProducao.Concluido;
                return true;
            default:
                status = StatusProducao.Pendente;
                return false;
        }
    }

    public static string ParaTexto(StatusProducao status) => status switch
    {
        StatusProducao.EmPreparo => "preparo",
        StatusProducao.Concluido => "concluido",
        _ => "pendente"
    };
}
