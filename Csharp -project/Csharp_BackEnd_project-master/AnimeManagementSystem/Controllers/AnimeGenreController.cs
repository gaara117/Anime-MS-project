using AnimeManagementSystem.Modal;
using AnimeManagementSystem.Repository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace AnimeManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AnimeGenreController : ControllerBase
    {
        [HttpGet]

        public IActionResult GetAnimeGener()
        {
            AnimeGener animeGener = new AnimeGener();
            var result = animeGener.GetAnimeGener();
            return Ok(result);
        }

        [HttpGet("{id}")]
        public IActionResult GetAnimeGenerById(int id)
        {
            AnimeGener animeGener = new AnimeGener();
            var result = animeGener.GetAnimeGenerByAnimeId(id);
            if (result == null || result.Count == 0)
                return NotFound();
            return Ok(result);
        }


        [Authorize(Roles = "Admin")]
        [HttpPost]

        public IActionResult InsertAnimeGener(AnimeGenre anime)
        {
            AnimeGener animeGener = new AnimeGener();
            animeGener.InsertAnimeGener(anime);
            return Ok();
        }

        [Authorize(Roles = "Admin")]
        [HttpPut]

        public IActionResult UpdateAnimeGener(AnimeGenre anime)
        {
            AnimeGener animeGener = new AnimeGener();
            animeGener.UpdateAnimeGener(anime);
            return Ok();
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete]
        public IActionResult DeleteAnimeGener(int animeId, int genreId)
        {
            AnimeGener animeGener = new AnimeGener();
            animeGener.DeleteAnimeGener(animeId, genreId);
            return Ok();
        }

    }
}
