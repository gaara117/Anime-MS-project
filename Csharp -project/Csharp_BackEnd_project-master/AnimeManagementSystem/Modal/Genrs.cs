using System.ComponentModel.DataAnnotations;

namespace AnimeManagementSystem.Modal
{
    public class Genrs
    {
        [Key]
        public int GenreID { get; set; }

        [Required]
        [StringLength(50)]
        public string GenreName { get; set; } = string.Empty;

        // Xiriirka Many-to-Many ee uu la leeyahay AnimeGenres
        public ICollection<AnimeGenre> AnimeGenres { get; set; } = new List<AnimeGenre>();
    }
}
