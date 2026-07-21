using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AnimeManagementSystem.Modal
{
    // Isla qaabka Favorite.cs (anime), laakiin xarafka (Character) ayuu
    // xiriiriyaa userka — si loo kala saaro anime-favorites & character-favorites.
    public class CharacterFavorite
    {
        [Key]
        public int CharacterFavoriteID { get; set; }

        [Required]
        public int UserID { get; set; }

        [ForeignKey("UserID")]
        public Users? Users { get; set; }

        [Required]
        public int CharacterID { get; set; }

        [ForeignKey("CharacterID")]
        public Character? Character { get; set; }

        public DateTime AddedDate { get; set; } = DateTime.Now;
    }
}
