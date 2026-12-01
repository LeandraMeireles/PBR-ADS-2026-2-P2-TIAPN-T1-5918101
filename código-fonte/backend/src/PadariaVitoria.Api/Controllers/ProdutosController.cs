using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PadariaVitoria.Api.Authorization;
using PadariaVitoria.Api.DTOs.Produtos;
using PadariaVitoria.Api.Services.Produtos;

namespace PadariaVitoria.Api.Controllers;

[ApiController]
[Route("produtos")]
[Authorize]
public sealed class ProdutosController(IProdutoService service) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = Perfis.BalcaoOuGerencia)]
    [ProducesResponseType(typeof(IReadOnlyList<ProdutoResponse>), StatusCodes.Status200OK)]
    public ActionResult<IReadOnlyList<ProdutoResponse>> Listar()
        => Ok(service.Listar());

    [HttpPost]
    [Authorize(Roles = Perfis.Gerencia)]
    [ProducesResponseType(typeof(ProdutoResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public ActionResult<ProdutoResponse> Criar([FromBody] SalvarProdutoRequest request)
    {
        var (ok, produto, erro) = service.Criar(request);
        if (!ok || produto is null)
        {
            return Problem(
                title: "Erro ao cadastrar produto",
                detail: erro,
                statusCode: StatusCodes.Status400BadRequest);
        }

        return CreatedAtAction(nameof(Listar), new { codigo = produto.Codigo }, produto);
    }

    [HttpPut("{codigo}")]
    [Authorize(Roles = Perfis.Gerencia)]
    [ProducesResponseType(typeof(ProdutoResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public ActionResult<ProdutoResponse> Atualizar(string codigo, [FromBody] SalvarProdutoRequest request)
    {
        var (ok, produto, erro, naoEncontrado) = service.Atualizar(codigo, request);
        if (naoEncontrado)
        {
            return Problem(
                title: "Produto não encontrado",
                detail: erro,
                statusCode: StatusCodes.Status404NotFound);
        }

        if (!ok || produto is null)
        {
            return Problem(
                title: "Erro ao atualizar produto",
                detail: erro,
                statusCode: StatusCodes.Status400BadRequest);
        }

        return Ok(produto);
    }

    [HttpDelete("{codigo}")]
    [Authorize(Roles = Perfis.Gerencia)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult Remover(string codigo)
    {
        if (!service.Remover(codigo))
        {
            return Problem(
                title: "Produto não encontrado",
                detail: $"Não existe produto com código '{codigo}'.",
                statusCode: StatusCodes.Status404NotFound);
        }

        return NoContent();
    }
}
