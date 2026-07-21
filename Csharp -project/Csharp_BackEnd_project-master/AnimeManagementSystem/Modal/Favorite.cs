using AnimeManagementSystem.Modal;
using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class Favorite
{
    [Key]
    public int FavoriteID { get; set; }

    [Required]
    public int UserID { get; set; }

    [ForeignKey("UserID")]
    public virtual Users Users { get; set; }

    [Required]
    public int AnimeID { get; set; }

    [ForeignKey("AnimeID")]
    public virtual Anime Anime { get; set; }

    public DateTime AddedDate { get; set; } = DateTime.Now;
}