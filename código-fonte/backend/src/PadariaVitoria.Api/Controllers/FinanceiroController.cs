using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PadariaVitoria.Api.Authorization;
using PadariaVitoria.Api.DTOs.Financeiro;
using PadariaVitoria.Api.Services.Financeiro;

namespace PadariaVitoria.Api.Controllers;

[ApiController]
[Route("financeiro")]
[Authorize(Roles = Perfis.Gerencia)]
public sealed class FinanceiroController(IFinanceiroService service) : ControllerBase
{
    private static readonly HashSet<string> DecisoesValidas =
        new(StringComparer.OrdinalIgnoreCase) { "approve", "reject" };

    [HttpGet("pix")]
    [ProducesResponseType(typeof(IReadOnlyList<PagamentoPixResponse>), StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<PagamentoPixResponse>> ListarPix()
        => Ok(service.ListarPixPendentes());

    [HttpPost("pix/{cardId}/{decisao}")]
    [ProducesResponseType(typeof(PagamentoPixResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public ActionResult<PagamentoPixResponse> DecidirPix(string cardId, string decisao)
    {
        if (!DecisoesValidas.Contains(decisao))
        {
            return Problem(
                title: "Decisão inválida",
                detail: $"A decisão '{decisao}' não é suportada. Use: approve ou reject.",
                statusCode: StatusCodes.Status400BadRequest);
        }

        var atualizado = service.DecidirPix(cardId, decisao);
        return atualizado is null
            ? Problem(title: "Pagamento não encontrado", detail: $"Não existe pagamento PIX '{cardId}'.", statusCode: StatusCodes.Status404NotFound)
            : Ok(atualizado);
    }

    [HttpGet("faturamento")]
    [ProducesResponseType(typeof(IReadOnlyList<RegistroFaturamentoResponse>), StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<RegistroFaturamentoResponse>> Faturamento([FromQuery] string? empresas)
        => Ok(service.ListarFaturamento(empresas));

    [HttpGet("faturamento/exportar")]
    [Produces("text/csv")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public IActionResult ExportarFaturamento([FromQuery] string? empresas)
    {
        var csv = service.GerarCsvFaturamento(empresas);
        return File(csv, "text/csv", "relatorio-faturamento-padaria-vitoria.csv");
    }
}
