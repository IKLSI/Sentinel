using Microsoft.AspNetCore.Mvc;
using Sentinel.API.Attributes;
using Sentinel.Application.ScoringModel.Get;

namespace Sentinel.API.Controllers;

[ApiController]
[Route("api/public/scoring-model")]
public class PublicScoringModelController : BaseController
{
    [HttpGet]
    [SkipConnectionScope]
    public ActionResult<ScoringModelDto> Get([FromServices] ScoringModelGetService service) =>
        ToActionResult(service.Execute());
}
