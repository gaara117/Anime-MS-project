namespace AnimeManagementSystem.Dto
{
    // Isticmaal POST api/user (diiwaan-gelinta/register) — Role iyo
    // IsSuspended halkan lagama qorin, sababtoo ah backend-ku isaga
    // ayaa iska dejiya (Role="User", IsSuspended=false) — fiiri
    // UserController.InsertUser.
    public class RegisterUserDto
    {
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
    }
}
