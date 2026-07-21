using AnimeManagementSystem.Dto;
using AnimeManagementSystem.Modal;
using AnimeManagementSystem.Repository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AnimeManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CharacterController : ControllerBase
    {
        // Liiska DHAMMAAN characters-ka (dhammaan anime-yada) — waxaa isticmaala
        // bogga Character.jsx, sidoo kale AnimeDetails (characters-ka anime-gan).
        [HttpGet]
        public IActionResult GetCharacters()
        {
            CharacterRepo repo = new CharacterRepo();
            return Ok(repo.GetAllCharacters());
        }

        [HttpGet("{id}")]
        public IActionResult GetCharacterById(int id)
        {
            CharacterRepo repo = new CharacterRepo();
            var character = repo.GetCharacterById(id);
            if (character == null) return NotFound();
            return Ok(character);
        }

        [HttpGet("by-anime/{animeId}")]
        public IActionResult GetCharactersByAnime(int animeId)
        {
            CharacterRepo repo = new CharacterRepo();
            return Ok(repo.GetCharactersByAnimeId(animeId));
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public IActionResult InsertCharacter([FromBody] CharacterDto dto)
        {
            var character = new Character
            {
                Name = dto.Name,
                Description = dto.Description,
                Role = dto.Role,
                ImageUrl = dto.ImageUrl,
                AnimeID = dto.AnimeID
            };

            CharacterRepo repo = new CharacterRepo();
            repo.InsertCharacter(character);
            return Ok("succes");
        }

        [Authorize(Roles = "Admin")]
        [HttpPut]
        public IActionResult UpdateCharacter([FromBody] CharacterDto dto)
        {
            var character = new Character
            {
                CharacterID = dto.CharacterID,
                Name = dto.Name,
                Description = dto.Description,
                Role = dto.Role,
                ImageUrl = dto.ImageUrl,
                AnimeID = dto.AnimeID
            };

            CharacterRepo repo = new CharacterRepo();
            repo.UpdateCharacter(character);
            return Ok("succes");
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult DeleteCharacter(int id)
        {
            CharacterRepo repo = new CharacterRepo();
            repo.DeleteCharacter(id);
            return Ok("succes");
        }
    }
}
