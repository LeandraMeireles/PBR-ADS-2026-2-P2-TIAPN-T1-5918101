using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PadariaVitoria.Api.Authorization;
using PadariaVitoria.Api.DTOs.Recorrencias;
using PadariaVitoria.Api.Services.Recorrencias;

namespace PadariaVitoria.Api.Controllers;

[ApiController]
[Route("recorrencias")]
[Authorize(Roles = Perfis.Gerencia)]
public sealed class RecorrenciasController(IRecorrenciaService service) : ControllerBase
{
    private static readonly HashSet<string> AcoesValidas =
        new(StringComparer.OrdinalIgnoreCase) { "skip", "pause", "cancel", "reactivate" };

    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<RecorrenciaResponse>), StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<RecorrenciaResponse>> Listar()
        => Ok(service.Listar());

    [HttpPost]
    [ProducesResponseType(typeof(RecorrenciaResponse), StatusCodes.Status201Created)]
    public ActionResult<RecorrenciaResponse> Criar([FromBody] SalvarRecorrenciaRequest request)
    {
        var criada = service.Criar(request);
        return CreatedAtAction(nameof(Listar), new { id = criada.Id }, criada);
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(RecorrenciaResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public ActionResult<RecorrenciaResponse> Atualizar(int id, [FromBody] SalvarRecorrenciaRequest request)
    {
        var atualizada = service.Atualizar(id, request);
        return atualizada is null
            ? Problem(title: "Recorrência não encontrada", detail: $"Não existe recorrência com id {id}.", statusCode: StatusCodes.Status404NotFound)
            : Ok(atualizada);
    }

    [HttpPost("{id:int}/{acao}")]
    [ProducesResponseType(typeof(RecorrenciaResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public ActionResult<RecorrenciaResponse> ExecutarAcao(int id, string acao)
    {
        if (!AcoesValidas.Contains(acao))
        {
            return Problem(
                title: "Ação inválida",
                detail: $"A ação '{acao}' não é suportada. Use: skip, pause, cancel ou reactivate.",
                statusCode: StatusCodes.Status400BadRequest);
        }

        var atualizada = service.ExecutarAcao(id, acao);
        return atualizada is null
            ? Problem(title: "Recorrência não encontrada", detail: $"Não existe recorrência com id {id}.", statusCode: StatusCodes.Status404NotFound)
            : Ok(atualizada);
    }
}
