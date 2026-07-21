namespace AnimeManagementSystem.Dto
{
    // Isticmaal POST/PUT api/anime — waa kaliya fields-ka dhab ahaan loo
    // baahan yahay marka la abuurayo/wax laga badalayo Anime. AnimeID waxaa
    // loo baahan yahay UPDATE oo kaliya (POST looma isticmaalo — waa la
    // dhaafi karaa/0 ha ahaato).
    public class AnimeDto
    {
        public int AnimeID { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int Episodes { get; set; } = 0;
        public int? ReleaseYear { get; set; }
        public decimal? Rating { get; set; }
        public int? StudioID { get; set; }
    }
}
