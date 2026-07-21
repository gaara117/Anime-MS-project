using AnimeManagementSystem.Modal;
using Microsoft.Data.SqlClient;

namespace AnimeManagementSystem.Repository
{
    public class FavoriteRepo
    {
        string connString = "data source=Shafie-DESKTOP\\SQLEXPRESS;initial catalog=AnimeManagementSystem;integrated security=True;Encrypt=False";

        public List<Favorite> GetFavoritesByUserID(int userID)
        {
            List<Favorite> favorites = new List<Favorite>();
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT * FROM Favorites WHERE UserID = @UserID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@UserID", userID);
                SqlDataReader reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    favorites.Add(new Favorite
                    {
                        FavoriteID = reader.GetInt32(0),
                        UserID = reader.GetInt32(1),
                        AnimeID = reader.GetInt32(2),
                        AddedDate = reader.GetDateTime(3)
                    });
                }
            }
            return favorites;
        }

        //Get all favorites

        public List<Favorite> GetAllFavorites()
        {
            List<Favorite> favorites = new List<Favorite>();
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT * FROM Favorites";
                SqlCommand cmd = new SqlCommand(query, conn);
                SqlDataReader reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    favorites.Add(new Favorite
                    {
                        FavoriteID = reader.GetInt32(0),
                        UserID = reader.GetInt32(1),
                        AnimeID = reader.GetInt32(2),
                        AddedDate = reader.GetDateTime(3)
                    });
                }
            }
            return favorites;
        }

        public void AddFavorite(Favorite favorite)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "INSERT INTO Favorites (UserID, AnimeID, AddedDate) VALUES (@UserID, @AnimeID, @AddedDate)";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@UserID", favorite.UserID);
                cmd.Parameters.AddWithValue("@AnimeID", favorite.AnimeID);
                cmd.Parameters.AddWithValue("@AddedDate", DateTime.Now);
                cmd.ExecuteNonQuery();
            }
        }
        public bool UpdateFavorite(int favoriteID, Favorite favorite)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();

                // Marka hore hubi in uusan jirin record kale oo isticmaalaya isku userID iyo animeID
                string checkQuery = "SELECT COUNT(*) FROM Favorites WHERE UserID = @UserID AND AnimeID = @AnimeID AND FavoriteID <> @FavoriteID";
                SqlCommand checkCmd = new SqlCommand(checkQuery, conn);
                checkCmd.Parameters.AddWithValue("@UserID", favorite.UserID);
                checkCmd.Parameters.AddWithValue("@AnimeID", favorite.AnimeID);
                checkCmd.Parameters.AddWithValue("@FavoriteID", favoriteID);

                int count = (int)checkCmd.ExecuteScalar();
                if (count > 0)
                {
                    return false; // Waxaa jira record kale oo isku mid ah (Duplicate)
                }

                // Haddii aysan jirin, markaas Update
                string query = "UPDATE Favorites SET UserID = @UserID, AnimeID = @AnimeID, AddedDate = @AddedDate WHERE FavoriteID = @FavoriteID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@FavoriteID", favoriteID);
                cmd.Parameters.AddWithValue("@UserID", favorite.UserID);
                cmd.Parameters.AddWithValue("@AnimeID", favorite.AnimeID);
                cmd.Parameters.AddWithValue("@AddedDate", DateTime.Now);

                int rowsAffected = cmd.ExecuteNonQuery();
                return rowsAffected > 0; // Wuxuu soo celinayaa true haddii wax la beddelay
            }
        }

        public void RemoveFavorite(int favoriteID)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "DELETE FROM Favorites WHERE FavoriteID = @FavoriteID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@FavoriteID", favoriteID);
                cmd.ExecuteNonQuery();
            }
        }
    }
}