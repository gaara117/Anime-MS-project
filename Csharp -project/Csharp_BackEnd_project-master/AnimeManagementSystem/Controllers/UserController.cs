using AnimeManagementSystem.Dto;
using AnimeManagementSystem.Modal;
using AnimeManagementSystem.Repository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AnimeManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        [Authorize(Roles = "Admin")]
        [HttpGet]
        public IActionResult GetDataUser()
        {
            UserRepository repo = new UserRepository();

            // Admin-ka waa la soo saaraa Users table-ka si login-ku u shaqeeyo,
            // laakiin bogga UserList.jsx (liiska users-ka) lama tusin — Admin-ku
            // account gaar ah ayuu yahay, xogtiisana lama badali karo, sidaa
            // darteed halkan waan ka soo saarnaa liiska kahor inta aan la soo
            // celin frontend-ka.
            var users = repo.GetDataUser()
                .Where(u => !u.Role.Equals("Admin", StringComparison.OrdinalIgnoreCase))
                .ToList();

            return Ok(users);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("{id}")]
        public IActionResult GetUserById(int id)
        {
            UserRepository repo = new UserRepository();
            var user = repo.GetUserById(id);
            if (user == null) return NotFound();

            // Isla arrintaas: Admin-ka lagama arki karo bogga user gaar ah.
            if (user.Role.Equals("Admin", StringComparison.OrdinalIgnoreCase))
            {
                return Forbid();
            }

            return Ok(user);
        }

        // Diiwaan-gelinta (register) — waa furan tahay, qof kasta wuu isticmaali karaa.
        [HttpPost]
        public IActionResult InsertUser([FromBody] RegisterUserDto dto)
        {
            // Admin waa hal akoon oo go'an (fiiri AuthController). Users-ka la
            // abuuro halkan had iyo jeer waa "User".
            var user = new Users
            {
                Username = dto.Username,
                Email = dto.Email,
                // Password-ka waxaan kaydinaynaa isaga oo BCrypt lagu hash-gareeyay —
                // marnaba qoraal cad (plain text) looma kaydiyo database-ka.
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.PasswordHash),
                Role = "User"
            };

            UserRepository repo = new UserRepository();
            repo.InsertUser(user);
            return Ok("succes");
        }

        // Isbeddel profile — MUHIIM: waxaan (ULOGIC AHAAN) go'aansanay in Admin-ku
        // uusan ku badali karin password (ama wax kale) user kale — Admin-ku
        // wuxuu KALIYA leeyahay Delete iyo Suspend/Unsuspend (fiiri hoos).
        // Sidaa darteed endpoint-kan waa mid user-ku isaga isticmaalo oo
        // kaliya, akoonkiisa gaarka ah — lama oggola inuu wax ka badalo user
        // kale, xitaa haddii uu Admin yahay.
        [Authorize]
        [HttpPut]
        public IActionResult UpdateUser([FromBody] UpdateUserDto update)
        {
            UserRepository repo = new UserRepository();
            var existing = repo.GetUserById(update.UserID);
            if (existing == null) return NotFound();

            // Admin-ka profile-kiisa waligiis lama badali karo halkan — isaga
            // wax-badalkiisu waa in uu ka dhacaa backend/SQL si toos ah oo
            // kaliya (fiiri AnimeManagementSystem.sql), ma aha mid API-ga laga
            // sameeyo.
            if (existing.Role.Equals("Admin", StringComparison.OrdinalIgnoreCase))
            {
                return Forbid();
            }

            // MUHIIM (amni): qof kasta oo login ah — Admin ku jira — wuxuu
            // badali karaa KALIYA akoonkiisa. Ma jiro wax "Admin bypass" ah
            // halkan, si Admin uusan marnaba u badalin password/xog user kale.
            var requesterIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)
                ?? User.FindFirst("sub")
                ?? User.Claims.FirstOrDefault(c => c.Type.EndsWith("/nameidentifier") || c.Type == "sub");

            if (requesterIdClaim == null || !int.TryParse(requesterIdClaim.Value, out int requesterId) ||
                requesterId != update.UserID)
            {
                return Forbid();
            }

            string finalHash = existing.PasswordHash;

            // Haddii uu rabo inuu password cusub geliyo, marka hore waa in la
            // hubiyaa inuu si sax ah u yaqaan password-kiisii hore.
            if (!string.IsNullOrWhiteSpace(update.PasswordHash))
            {
                if (string.IsNullOrWhiteSpace(update.CurrentPassword) ||
                    !BCrypt.Net.BCrypt.Verify(update.CurrentPassword, existing.PasswordHash))
                {
                    return BadRequest(new { message = "Your current password is incorrect." });
                }

                finalHash = BCrypt.Net.BCrypt.HashPassword(update.PasswordHash);
            }

            var toSave = new Users
            {
                UserID = update.UserID,
                Username = update.Username,
                Email = update.Email,
                PasswordHash = finalHash,
                Role = "User" // Isla arrintaas: lama oggola in laga dhigo "Admin" xogta database-ka.
            };

            repo.UpdateUser(toSave);
            return Ok("succes");
        }

        // Admin oo kaliya — wuu jooj karaa login-ka user-kan ilaa uu dib u
        // fasaxo (Unsuspend). Xogtiisa marnaba lama tirtiro.
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/suspend")]
        public IActionResult SuspendUser(int id)
        {
            UserRepository repo = new UserRepository();
            var existing = repo.GetUserById(id);
            if (existing == null) return NotFound();

            if (existing.Role.Equals("Admin", StringComparison.OrdinalIgnoreCase))
            {
                return Forbid();
            }

            repo.SetSuspended(id, true);
            return Ok("succes");
        }

        // Admin oo kaliya — dib u fasaxa user-kii la Suspend gareeyay, si uu
        // mar kale u login gareeyo isla email/password-kiisii hore.
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}/unsuspend")]
        public IActionResult UnsuspendUser(int id)
        {
            UserRepository repo = new UserRepository();
            var existing = repo.GetUserById(id);
            if (existing == null) return NotFound();

            repo.SetSuspended(id, false);
            return Ok("succes");
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public IActionResult DeleteUser(int id)
        {
            UserRepository repo = new UserRepository();

            // Admin-ka lama tirtiri karo — account go'an oo joogto ah.
            var existing = repo.GetUserById(id);
            if (existing != null && existing.Role.Equals("Admin", StringComparison.OrdinalIgnoreCase))
            {
                return Forbid();
            }

            repo.DeleteUser(id);
            return Ok("succes");
        }
    }
}
