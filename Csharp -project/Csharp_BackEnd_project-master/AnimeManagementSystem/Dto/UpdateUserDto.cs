namespace AnimeManagementSystem.Dto
{
    // La isticmaalo marka la beddelayo user (PUT /api/user).
    // PasswordHash halkan waa password CUSUB (qoraal cad, weli lama hash-gareyn) —
    // haddii maran yahay, password-kii hore isma badalayo.
    // CurrentPassword waxaa loo baahan yahay KALIYA marka user-ku isaga
    // beddelayo password-kiisa (UserProfile) — loogu talagalay in la hubiyo
    // inuu yaqaan password-kiisii hore ka hor intaan la badalin.
    public class UpdateUserDto
    {
        public int UserID { get; set; }
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PasswordHash { get; set; }
        public string? CurrentPassword { get; set; }
    }
}
