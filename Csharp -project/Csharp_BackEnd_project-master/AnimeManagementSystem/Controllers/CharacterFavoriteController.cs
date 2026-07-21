using AnimeManagementSystem.Dto;
using AnimeManagementSystem.Modal;
using AnimeManagementSystem.Repository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AnimeManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CharacterFavoriteController : ControllerBase
    {
        // Liiska DHAMMAAN character-favorites (dhammaan users-ka) — Admin oo
        // kaliya, isla habka FavoriteController.
        [Authorize(Roles = "Admin")]
        [HttpGet]
        public IActionResult GetAllCharacterFavorites()
        {
            CharacterFavoriteRepo repo = new CharacterFavoriteRepo();
            return Ok(repo.GetAllCharacterFavorites());
        }

        // Character-favorites-ka user gaar ah — bogga My Favorites (user-facing).
        [HttpGet("{userID}")]
        public IActionResult GetCharacterFavoritesByUserID(int userID)
        {
            CharacterFavoriteRepo repo = new CharacterFavoriteRepo();
            return Ok(repo.GetCharacterFavoritesByUserID(userID));
        }

        [Authorize]
        [HttpPost]
        public IActionResult AddCharacterFavorite([FromBody] CharacterFavoriteDto dto)
        {
            if (dto == null) return BadRequest("Xogta lama helin");

            CharacterFavoriteRepo repo = new CharacterFavoriteRepo();
            var existing = repo.GetCharacterFavoritesByUserID(dto.UserID);

            if (existing.Any(f => f.CharacterID == dto.CharacterID))
            {
                return BadRequest("Character-kan mar hore ayuu ku jiraa Favorites-kaaga.");
            }

            var favorite = new CharacterFavorite
            {
                UserID = dto.UserID,
                CharacterID = dto.CharacterID,
                AddedDate = DateTime.Now
            };

            repo.AddCharacterFavorite(favorite);
            return Ok("Si guul leh ayaa loogu daray Favorites!");
        }

        [Authorize]
        [HttpDelete("{characterFavoriteID}")]
        public IActionResult DeleteCharacterFavorite(int characterFavoriteID)
        {
            CharacterFavoriteRepo repo = new CharacterFavoriteRepo();
            repo.RemoveCharacterFavorite(characterFavoriteID);
            return Ok();
        }
    }
}
