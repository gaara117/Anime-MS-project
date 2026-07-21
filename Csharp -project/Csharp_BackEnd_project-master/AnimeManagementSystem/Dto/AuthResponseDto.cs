namespace AnimeManagementSystem.Dto
{
    // Waxaa dib loogu celiyaa markii login-ku guuleysto — frontend-ku wuxuu
    // token-ka ku kaydiyaa (localStorage) oo ku daraa Authorization header-ka
    // requests-ka soo socda.
    public class AuthResponseDto
    {
        public string Token { get; set; } = string.Empty;
        public int UserID { get; set; }
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
    }
}
