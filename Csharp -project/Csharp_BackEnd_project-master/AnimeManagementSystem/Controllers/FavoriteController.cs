using AnimeManagementSystem.Dto;
using AnimeManagementSystem.Repository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace AnimeManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FavoriteController : ControllerBase
    {
        //get all favorites
        [Authorize(Roles = "Admin")]
        [HttpGet]
        public IActionResult GetAllFavorites()
        {
            FavoriteRepo favoriteRepo = new FavoriteRepo();
            var favorites = favoriteRepo.GetAllFavorites();
            return Ok(favorites);
        }
        //get favorites by user id
        [HttpGet("{userID}")]
        public IActionResult GetFavoritesByUserID(int userID)
        {
            FavoriteRepo favoriteRepo = new FavoriteRepo();
            var favorites = favoriteRepo.GetFavoritesByUserID(userID);
            return Ok(favorites);
        }

        //add favorite
        [Authorize]
        [HttpPost]
        public IActionResult AddFavorite([FromBody] FavoriteDto favoriteDto)
        {
            // 1. Hubi in xogta ay saxan tahay
            if (favoriteDto == null) return BadRequest("Xogta lama helin");

            FavoriteRepo favoriteRepo = new FavoriteRepo();

            // 2. Hubi haddii uu user-ku horay u keydsaday anime-gan (Check for duplicates)
            var existingFavorites = favoriteRepo.GetFavoritesByUserID(favoriteDto.UserID);

            // Haddii uu animeID-gan ku jiro liiska favorites-ka user-ka
            if (existingFavorites.Any(f => f.AnimeID == favoriteDto.AnimeID))
            {
                return BadRequest("Anime-gan mar hore ayuu ku jiraa Favorites-kaaga.");
            }

            // 3. Abuur object-ga Favorite-ka
            Favorite favorite = new Favorite
            {
                UserID = favoriteDto.UserID,
                AnimeID = favoriteDto.AnimeID,
                AddedDate = DateTime.Now
            };

            // 4. U dir Repository-ga si loo kaydiyo
            favoriteRepo.AddFavorite(favorite);

            return Ok("Si guul leh ayaa loogu daray Favorites!");
        }

        [Authorize]
        [HttpPut("{favoriteID}")]
        public IActionResult UpdateFavorite(int favoriteID, [FromBody] FavoriteDto dto)
        {
            // U beddel DTO-ga Favorite object
            Favorite favorite = new Favorite
            {
                UserID = dto.UserID,
                AnimeID = dto.AnimeID
            };

            FavoriteRepo repo = new FavoriteRepo();
            bool updated = repo.UpdateFavorite(favoriteID, favorite);

            if (!updated)
            {
                return BadRequest("Ma suuragalin in la beddelo (ama Anime-gan mar hore ayaa loogu daray user-kan).");
            }

            return Ok("Si guul leh ayaa loo cusboonaysiiyay!");
        }
        [Authorize]
        [HttpDelete("{favoriteID}")]

        public IActionResult DeleteFavorite(int favoriteID)
        {
            FavoriteRepo favoriteRepo = new FavoriteRepo();
            favoriteRepo.RemoveFavorite(favoriteID);
            return Ok();
        }
    }
}
