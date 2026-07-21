using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AnimeManagementSystem.Modal
{
    // Character = qofka/xarafka anime-ga (tusaale: Eren Yeager). Waxa uu la
    // xiriiraa hal Anime (AnimeID), user-yaduna way ka favorite gareyn karaan
    // sidoo kale animeyada (fiiri CharacterFavorite.cs).
    public class Character
    {
        [Key]
        public int CharacterID { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        // Doorka uu ka wado sheekada (Main, Supporting, Antagonist, iwm.) —
        // ikhtiyaari ah, waxaa loo isticmaalaa filter-ka Character.jsx.
        [StringLength(50)]
        public string? Role { get; set; }

        [StringLength(500)]
        public string? ImageUrl { get; set; }

        [Required]
        public int AnimeID { get; set; }

        [ForeignKey("AnimeID")]
        public Anime? Anime { get; set; }
    }
}
