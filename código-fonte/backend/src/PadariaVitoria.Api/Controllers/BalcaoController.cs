using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PadariaVitoria.Api.Authorization;
using PadariaVitoria.Api.DTOs.Balcao;
using PadariaVitoria.Api.Services.Balcao;

namespace PadariaVitoria.Api.Controllers;

[ApiController]
[Route("balcao")]
[Authorize(Roles = Perfis.BalcaoOuGerencia)]
public sealed class BalcaoController(IBalcaoService service) : ControllerBase
{
    [HttpGet("pedidos")]
    [ProducesResponseType(typeof(IReadOnlyList<PedidoBalcaoResponse>), StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<PedidoBalcaoResponse>> Listar()
        => Ok(service.Listar());

    [HttpPost("pedidos/{id:int}/devolucao")]
    [ProducesResponseType(typeof(PedidoBalcaoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public ActionResult<PedidoBalcaoResponse> Devolver(int id, [FromBody] DevolucaoRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Reason))
        {
            return Problem(
                title: "Motivo obrigatório",
                detail: "Informe o motivo da devolução à produção.",
                statusCode: StatusCodes.Status400BadRequest);
        }

        var setor = string.IsNullOrWhiteSpace(request.Sector) ? "padaria" : request.Sector.Trim();
        var atualizado = service.Devolver(id, setor, request.Reason.Trim());
        return atualizado is null
            ? Problem(title: "Pedido não encontrado", detail: $"Não existe pedido com id {id}.", statusCode: StatusCodes.Status404NotFound)
            : Ok(atualizado);
    }

    [HttpPost("pedidos/{id:int}/liquidar")]
    [ProducesResponseType(typeof(PedidoBalcaoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public ActionResult<PedidoBalcaoResponse> Liquidar(int id, [FromBody] LiquidarRequest request)
    {
        if (request.TotalAmount < 0)
        {
            return Problem(
                title: "Valor inválido",
                detail: "O valor da cobrança não pode ser negativo.",
                statusCode: StatusCodes.Status400BadRequest);
        }

        var atualizado = service.Liquidar(id, request.TotalAmount);
        return atualizado is null
            ? Problem(title: "Pedido não encontrado", detail: $"Não existe pedido com id {id}.", statusCode: StatusCodes.Status404NotFound)
            : Ok(atualizado);
    }
}
