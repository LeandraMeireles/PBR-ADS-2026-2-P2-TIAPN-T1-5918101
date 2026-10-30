using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PadariaVitoria.Api.Authorization;
using PadariaVitoria.Api.DTOs.Producao;
using PadariaVitoria.Api.Services.Producao;

namespace PadariaVitoria.Api.Controllers;

[ApiController]
[Route("producao")]
[Authorize(Roles = Perfis.ProducaoOuGerencia)]
public sealed class ProducaoController(IProducaoService service) : ControllerBase
{
    [HttpGet("pedidos")]
    [ProducesResponseType(typeof(IReadOnlyList<PedidoProducaoResponse>), StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<PedidoProducaoResponse>> Listar()
    {
        // Gerência vê todos os setores; cada setor de produção vê apenas o seu.
        var filtro = User.IsInRole(Perfis.Gerencia) ? null : User.FindFirstValue("setor");
        return Ok(service.Listar(filtro));
    }

    [HttpPatch("pedidos/{id:int}/setores/{setor}")]
    [ProducesResponseType(typeof(PedidoProducaoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public ActionResult<PedidoProducaoResponse> AtualizarStatusSetor(int id, string setor, [FromBody] AtualizarStatusSetorRequest request)
    {
        if (!PodeAlterarSetor(setor))
        {
            return Problem(
                title: "Acesso negado",
                detail: $"Seu setor não pode alterar a produção do setor '{setor}'.",
                statusCode: StatusCodes.Status403Forbidden);
        }

        if (!StatusProducaoMapper.TentarConverter(request.Status, out var status))
        {
            return Problem(
                title: "Status inválido",
                detail: $"O status '{request.Status}' não é suportado. Use: pendente, preparo ou concluido.",
                statusCode: StatusCodes.Status400BadRequest);
        }

        var atualizado = service.AtualizarStatusSetor(id, setor, status);
        return atualizado is null
            ? Problem(title: "Pedido ou setor não encontrado", detail: $"Não existe o setor '{setor}' no pedido {id}.", statusCode: StatusCodes.Status404NotFound)
            : Ok(atualizado);
    }

    private bool PodeAlterarSetor(string setor)
        => User.IsInRole(Perfis.Gerencia)
           || string.Equals(User.FindFirstValue("setor"), setor, StringComparison.OrdinalIgnoreCase);
}
