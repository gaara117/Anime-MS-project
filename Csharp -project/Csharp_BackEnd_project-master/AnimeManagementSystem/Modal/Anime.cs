using AnimeManagementSystem.Modal;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AnimeManagementSystem.Modal
{
    public class Anime
    {
        [Key]
        public int AnimeID { get; set; }

        [Required]
        [StringLength(250)]
        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        public int Episodes { get; set; } = 0;

        public int? ReleaseYear { get; set; }

        [Column(TypeName = "decimal(3,1)")] // Wuxuu la mid yahay DECIMAL(3,1)-kii SQL
        public decimal? Rating { get; set; }

        // Foreign Key Link: Kani wuxuu ku xirayaa shaxda Studio
        public int? StudioID { get; set; }

        [ForeignKey("StudioID")]
        public StudioModal? Studio { get; set; } // Kani waa shayga (Object) studio-ga oo dhan kuu keenaya

        // Ku dar kani dhamaadka class-ka Anime (gudaha Anime.cs)
        public ICollection<AnimeGenre> AnimeGenres { get; set; } = new List<AnimeGenre>();
    }
}

