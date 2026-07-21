using System.ComponentModel.DataAnnotations;

namespace AnimeManagementSystem.Modal
{
    public class StudioModal
    {
        [Key] // Kani wuxuu sheegayaa inuu yahay Primary Key (identity)
        public int StudioID { get; set; }

        [Required] // Kani wuxuu ka dhigayaa inaan laga tegi karin (NOT NULL)
        [StringLength(100)]
        public string StudioName { get; set; } = string.Empty;

        public int ? FoundedYear { get; set; } // '?' waxay ka dhigaysaa inuu noqon karo badhan maran (Nullable)

        [StringLength(50)]
        public string Country { get; set; } = "Japan";

        // Navigation Property: Kani wuxuu C# u sheegayaa in Studio-gaan uu leeyahay liis anime-yo ah
        public ICollection<Anime> Animes { get; set; } = new List<Anime>();
    }
}
