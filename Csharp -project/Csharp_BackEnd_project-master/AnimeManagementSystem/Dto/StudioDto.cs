namespace AnimeManagementSystem.Dto
{
    // Isticmaal POST/PUT api/studio — StudioID oo kaliya waxaa loo baahan
    // yahay UPDATE (POST waa la dhaafi karaa/0).
    public class StudioDto
    {
        public int StudioID { get; set; }
        public string StudioName { get; set; } = string.Empty;
        public int? FoundedYear { get; set; }
        public string Country { get; set; } = "Japan";
    }
}
