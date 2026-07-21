namespace AnimeManagementSystem.Dto
{
    // Isticmaal POST/PUT api/genrs — GenreID oo kaliya waxaa loo baahan yahay
    // UPDATE (POST waa la dhaafi karaa/0).
    public class GenreDto
    {
        public int GenreID { get; set; }
        public string GenreName { get; set; } = string.Empty;
    }
}
