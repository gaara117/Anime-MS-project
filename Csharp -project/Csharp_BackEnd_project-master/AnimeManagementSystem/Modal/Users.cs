using System.ComponentModel.DataAnnotations;

namespace AnimeManagementSystem.Modal
{
    public class Users
    {
        [Key]
        public int UserID { get; set; }

        [Required]
        [StringLength(50)]
        public string Username { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [StringLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [StringLength(255)]
        public string PasswordHash { get; set; } = string.Empty;

        [StringLength(20)]
        public string Role { get; set; } = "User"; // Admin ama User

        // Haddii true, user-kan lama ogola inuu login gareeyo (fiiri
        // AuthController.Login) — Admin ayaa Suspend/Unsuspend gareeya
        // (UserController), lama tirtirin xogtiisa, si mustaqbal loogu
        // soo celin karo (unsuspend).
        public bool IsSuspended { get; set; } = false;
    }
}
