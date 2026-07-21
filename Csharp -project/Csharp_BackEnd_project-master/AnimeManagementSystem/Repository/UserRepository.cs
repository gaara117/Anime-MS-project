using AnimeManagementSystem.Modal;
using Microsoft.Data.SqlClient;
namespace AnimeManagementSystem.Repository
{
    public class UserRepository
    {
        String connString = "data source=Shafie-DESKTOP\\SQLEXPRESS;initial catalog=AnimeManagementSystem;integrated security=True;Encrypt=False";

        private Users MapUser(SqlDataReader reader) => new Users
        {
            UserID = Convert.ToInt32(reader["UserID"]),
            Username = reader["Username"].ToString(),
            Email = reader["Email"].ToString(),
            PasswordHash = reader["PasswordHash"].ToString(),
            Role = reader["Role"].ToString(),
            IsSuspended = reader["IsSuspended"] != DBNull.Value && Convert.ToBoolean(reader["IsSuspended"])
        };

        public List<Users> GetDataUser()
        {
            List<Users> usersList = new List<Users>();
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT * FROM Users";
                SqlCommand cmd = new SqlCommand(query, conn);
                SqlDataReader reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    usersList.Add(MapUser(reader));
                }
            }
            return usersList;
        }

        public Users? GetUserById(int userId)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT * FROM Users WHERE UserID = @UserID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@UserID", userId);
                SqlDataReader reader = cmd.ExecuteReader();
                if (reader.Read())
                {
                    return MapUser(reader);
                }
            }
            return null;
        }

        public Users? GetUserByEmail(string email)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT * FROM Users WHERE Email = @Email";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@Email", email);
                SqlDataReader reader = cmd.ExecuteReader();
                if (reader.Read())
                {
                    return MapUser(reader);
                }
            }
            return null;
        }

        //insertion

        public void InsertUser(Users user)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                // IsSuspended marnaba lagama dhigo TRUE marka la abuurayo — waa 0/false default.
                string query = "INSERT INTO Users (Username, Email, PasswordHash, Role, IsSuspended) VALUES (@Username, @Email, @PasswordHash, @Role, 0)";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@Username", user.Username);
                cmd.Parameters.AddWithValue("@Email", user.Email);
                cmd.Parameters.AddWithValue("@PasswordHash", user.PasswordHash);
                cmd.Parameters.AddWithValue("@Role", user.Role);
                cmd.ExecuteNonQuery();
            }
        }


        //update — Username/Email/PasswordHash oo kaliya (Role, IsSuspended
        // waxaa lagu maamulaa jidad kale, fiiri UserController).

        public void UpdateUser(Users user)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "UPDATE Users SET Username = @Username, Email = @Email, PasswordHash = @PasswordHash, Role = @Role WHERE UserID = @UserID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@UserID", user.UserID);
                cmd.Parameters.AddWithValue("@Username", user.Username);
                cmd.Parameters.AddWithValue("@Email", user.Email);
                cmd.Parameters.AddWithValue("@PasswordHash", user.PasswordHash);
                cmd.Parameters.AddWithValue("@Role", user.Role);
                cmd.ExecuteNonQuery();
            }
        }

        // Admin oo kaliya ayaa isticmaala — fiiri UserController.SuspendUser /
        // UnsuspendUser. Marnaba lama tirtiro xogta user-ka, waa la joojiyaa
        // login-kiisa oo kaliya, mustaqbalna waa la soo celin karaa.
        public void SetSuspended(int userId, bool suspended)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "UPDATE Users SET IsSuspended = @IsSuspended WHERE UserID = @UserID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@UserID", userId);
                cmd.Parameters.AddWithValue("@IsSuspended", suspended);
                cmd.ExecuteNonQuery();
            }
        }


        //delete

        public void DeleteUser(int userId)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "DELETE FROM Users WHERE UserID = @UserID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@UserID", userId);
                cmd.ExecuteNonQuery();
            }
        }
}
}
