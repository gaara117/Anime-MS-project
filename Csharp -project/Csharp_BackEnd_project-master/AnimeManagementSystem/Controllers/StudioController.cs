using AnimeManagementSystem.Dto;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace AnimeManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StudioController : ControllerBase
    {
        [HttpGet]
        public IActionResult GetStudios()
        {
            Repository.StudioRepo repo = new Repository.StudioRepo();
            var studios = repo.GetStudios();
            return Ok(studios);
        }

        [HttpGet("{id}")]
        public IActionResult GetStudioById(int id)
        {
            Repository.StudioRepo repo = new Repository.StudioRepo();
            var studio = repo.GetStudioById(id);
            if (studio == null) return NotFound();
            return Ok(studio);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public IActionResult InsertStudio([FromBody] StudioDto dto)
        {
            var studio = new Modal.StudioModal
            {
                StudioName = dto.StudioName,
                FoundedYear = dto.FoundedYear,
                Country = dto.Country
            };
            Repository.StudioRepo repo = new Repository.StudioRepo();
            repo.InsertStudio(studio);
            return Ok();
        }

        [Authorize(Roles = "Admin")]
        [HttpPut]
        public IActionResult UpdateStudio([FromBody] StudioDto dto)
        {
            var studio = new Modal.StudioModal
            {
                StudioID = dto.StudioID,
                StudioName = dto.StudioName,
                FoundedYear = dto.FoundedYear,
                Country = dto.Country
            };
            Repository.StudioRepo repo = new Repository.StudioRepo();
            repo.UpdateStudio(studio);
            return Ok();
        }
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult DeleteStudio(int id)
        {
            Repository.StudioRepo repo = new Repository.StudioRepo();
            repo.DeleteStudio(id);
            return Ok();
        }
    }
}
