using AnimeManagementSystem.Modal;
using Microsoft.Data.SqlClient;

namespace AnimeManagementSystem.Repository
{
    // Isla qaabka FavoriteRepo.cs, laakiin Characters ayay xiriiriyaan, ma
    // ahan Anime.
    public class CharacterFavoriteRepo
    {
        string connString = "data source=Shafie-DESKTOP\\SQLEXPRESS;initial catalog=AnimeManagementSystem;integrated security=True;Encrypt=False";

        public List<CharacterFavorite> GetAllCharacterFavorites()
        {
            List<CharacterFavorite> favorites = new List<CharacterFavorite>();
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT * FROM CharacterFavorites";
                SqlCommand cmd = new SqlCommand(query, conn);
                SqlDataReader reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    favorites.Add(new CharacterFavorite
                    {
                        CharacterFavoriteID = reader.GetInt32(0),
                        UserID = reader.GetInt32(1),
                        CharacterID = reader.GetInt32(2),
                        AddedDate = reader.GetDateTime(3)
                    });
                }
            }
            return favorites;
        }

        public List<CharacterFavorite> GetCharacterFavoritesByUserID(int userID)
        {
            List<CharacterFavorite> favorites = new List<CharacterFavorite>();
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT * FROM CharacterFavorites WHERE UserID = @UserID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@UserID", userID);
                SqlDataReader reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    favorites.Add(new CharacterFavorite
                    {
                        CharacterFavoriteID = reader.GetInt32(0),
                        UserID = reader.GetInt32(1),
                        CharacterID = reader.GetInt32(2),
                        AddedDate = reader.GetDateTime(3)
                    });
                }
            }
            return favorites;
        }

        public void AddCharacterFavorite(CharacterFavorite favorite)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "INSERT INTO CharacterFavorites (UserID, CharacterID, AddedDate) VALUES (@UserID, @CharacterID, @AddedDate)";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@UserID", favorite.UserID);
                cmd.Parameters.AddWithValue("@CharacterID", favorite.CharacterID);
                cmd.Parameters.AddWithValue("@AddedDate", DateTime.Now);
                cmd.ExecuteNonQuery();
            }
        }

        public void RemoveCharacterFavorite(int characterFavoriteID)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "DELETE FROM CharacterFavorites WHERE CharacterFavoriteID = @CharacterFavoriteID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@CharacterFavoriteID", characterFavoriteID);
                cmd.ExecuteNonQuery();
            }
        }
    }
}
