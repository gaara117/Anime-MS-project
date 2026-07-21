namespace AnimeManagementSystem.Dto
{
    // Isticmaal POST/PUT api/character — CharacterID oo kaliya waxaa loo
    // baahan yahay UPDATE (POST waa la dhaafi karaa/0). Ma jiro "Anime"
    // navigation object oo halkan ku jira — AnimeID (int) oo kaliya.
    public class CharacterDto
    {
        public int CharacterID { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? Role { get; set; }
        public string? ImageUrl { get; set; }
        public int AnimeID { get; set; }
    }
}
