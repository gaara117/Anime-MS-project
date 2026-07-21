using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AnimeManagementSystem.Modal
{
    public class ReviewModal
    {
        [Key]
        public int ReviewID { get; set; }

        [Required]
        public int UserID { get; set; }

        [ForeignKey("UserID")]
        public virtual Users? Users { get; set; }

        [Required]
        public int AnimeID { get; set; }

        [ForeignKey("AnimeID")]
        public virtual Anime? Anime { get; set; }

        [Range(1, 10)]
        public decimal Rating { get; set; }

        public string? Comment { get; set; }

        public DateTime ReviewDate { get; set; } = DateTime.Now;
    }
}
