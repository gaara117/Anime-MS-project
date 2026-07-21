using AnimeManagementSystem.Dto;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace AnimeManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class GenrsController : ControllerBase
    {
        [HttpGet]

        public IActionResult GetGenres()
        {
            Repository.GenrsRepo repo = new Repository.GenrsRepo();
            var genres = repo.GetGenres();
            return Ok(genres);
        }

        [HttpGet("{id}")]
        public IActionResult GetGenreById(int id)
        {
            Repository.GenrsRepo repo = new Repository.GenrsRepo();
            var genre = repo.GetGenreById(id);
            if (genre == null) return NotFound();
            return Ok(genre);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public IActionResult InsertGenre([FromBody] GenreDto dto)
        {
            var genre = new Modal.Genrs { GenreName = dto.GenreName };
            Repository.GenrsRepo repo = new Repository.GenrsRepo();
            repo.InsertGenre(genre);
            return Ok();
        }

        [Authorize(Roles = "Admin")]
        [HttpPut]
        public IActionResult UpdateGenre([FromBody] GenreDto dto)
        {
            var genre = new Modal.Genrs { GenreID = dto.GenreID, GenreName = dto.GenreName };
            Repository.GenrsRepo repo = new Repository.GenrsRepo();
            repo.UpdateGenre(genre);
            return Ok();
        }
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult DeleteGenre(int id)
        {
            Repository.GenrsRepo repo = new Repository.GenrsRepo();
            repo.DeleteGenre(id);
            return Ok();
        }
    }
}
