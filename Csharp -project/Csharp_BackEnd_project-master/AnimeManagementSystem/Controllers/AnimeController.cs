using AnimeManagementSystem.Dto;
using AnimeManagementSystem.Modal;
using AnimeManagementSystem.Repository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace AnimeManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AnimeController : ControllerBase
    {
        [HttpGet]
        public IActionResult GetAnime()
        {
            AnimeRepo repo = new AnimeRepo();
            
            return Ok(repo.GetAnime());
        }

        [HttpGet("{id}")]
        public IActionResult GetAnimeById(int id)
        {
            AnimeRepo repo = new AnimeRepo();
            var anime = repo.GetAnimeById(id);
            if (anime == null) return NotFound();
            return Ok(anime);
        }



        [Authorize(Roles = "Admin")]
        [HttpPost]

        public IActionResult InsertAnime([FromBody] AnimeDto dto)
        {
            var anime = new Anime
            {
                Title = dto.Title,
                Description = dto.Description,
                Episodes = dto.Episodes,
                ReleaseYear = dto.ReleaseYear,
                Rating = dto.Rating,
                StudioID = dto.StudioID
            };

            AnimeRepo repo = new AnimeRepo();
            repo.InsertAnime(anime);
            return Ok("succsess");

        }

        [Authorize(Roles = "Admin")]
        [HttpPut]
        public IActionResult UpdateAnime([FromBody] AnimeDto dto)
        {
            var anime = new Anime
            {
                AnimeID = dto.AnimeID,
                Title = dto.Title,
                Description = dto.Description,
                Episodes = dto.Episodes,
                ReleaseYear = dto.ReleaseYear,
                Rating = dto.Rating,
                StudioID = dto.StudioID
            };

            AnimeRepo repo = new AnimeRepo();
            repo.UpdateAnime(anime);
            return Ok("succsess");
        }


        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]

        public IActionResult DeleteAnime(int id)
        {
            AnimeRepo repo = new AnimeRepo();
            repo.DeleteAnime(id);
            return Ok("succsess");
        }

    }
}
