using System.ComponentModel.DataAnnotations.Schema;

namespace AnimeManagementSystem.Modal
{
    public class AnimeGenre
    {
        public int AnimeID { get; set; }

        [ForeignKey("AnimeID")]
        public Anime? Anime { get; set; }

        public int GenreID { get; set; }

        [ForeignKey("GenreID")]
        public Genrs? Genre { get; set; }
    }
}
