using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using AnimeManagementSystem.Dto;
using AnimeManagementSystem.Repository;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;

namespace AnimeManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IConfiguration _config;

        public AuthController(IConfiguration config)
        {
            _config = config;
        }

        // POST /api/auth/login
        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginDto login)
        {
            UserRepository repo = new UserRepository();
            var user = repo.GetUserByEmail(login.Email.Trim());

            // Fariin guud oo aan sheegin in email-ka jiro iyo in kale (amni)
            if (user == null || !BCrypt.Net.BCrypt.Verify(login.Password, user.PasswordHash))
            {
                return Unauthorized(new { message = "The email or password is incorrect." });
            }

            // Haddii Admin-ku uu Suspend gareeyay akoonkan, email/password-ka
            // labadaba lama isticmaali karo ilaa Admin-ku uu dib u fasaxo
            // (Unsuspend) — fiiri UserController.SuspendUser/UnsuspendUser.
            if (user.IsSuspended)
            {
                return StatusCode(403, new { message = "Your account has been suspended. Please contact the administrator." });
            }

            // MUHIIM (ilaalin dheeraad ah): Role "Admin" waa in uu had iyo jeer
            // isku xirnaadaa email-ka go'an ee group7@gmail.com. InsertUser/
            // UpdateUser (UserController) mar hore way ka ilaalinayaan in DB-ga
            // lagu abuuro Admin kale, laakiin halkan sidoo kale waan ku
            // xakameynaa — haddii warqad DB ah oo Admin ah leh email kale la
            // helo si kasta ha ahaatee, lama ogola inay Admin u login gareeyaan.
            const string AdminEmail = "group7@gmail.com";
            if (user.Role.Equals("Admin", StringComparison.OrdinalIgnoreCase) &&
                !user.Email.Equals(AdminEmail, StringComparison.OrdinalIgnoreCase))
            {
                return Unauthorized(new { message = "The email or password is incorrect." });
            }

            var token = GenerateJwtToken(user.UserID, user.Username, user.Email, user.Role);

            return Ok(new AuthResponseDto
            {
                Token = token,
                UserID = user.UserID,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role
            });
        }

        private string GenerateJwtToken(int userId, string username, string email, string role)
        {
            var jwtSection = _config.GetSection("Jwt");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSection["Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()),
                new Claim("username", username),
                new Claim(ClaimTypes.Email, email),
                new Claim(ClaimTypes.Role, role),
            };

            var expiryMinutes = double.TryParse(jwtSection["ExpiryMinutes"], out var m) ? m : 120;

            var token = new JwtSecurityToken(
                issuer: jwtSection["Issuer"],
                audience: jwtSection["Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
