using AnimeManagementSystem.Modal;
using Microsoft.Data.SqlClient;
using System.Security.Cryptography.X509Certificates;

namespace AnimeManagementSystem.Repository
{
    public class AnimeRepo
    {
        String connString = "data source=Shafie-DESKTOP\\SQLEXPRESS;initial catalog=AnimeManagementSystem;integrated security=True;Encrypt=False";



        public List<Anime> GetAnime()
        {
            List<Anime> anime = new List<Anime>();
            using(SqlConnection conn = new SqlConnection(connString)) 
            {
                conn.Open();
                String query = "SELECT * FROM Anime";
                SqlCommand cmd = new SqlCommand(query, conn);
                SqlDataReader reader = cmd.ExecuteReader();
                foreach (var item in reader)
                {
                    Anime a = new Anime();
                    a.AnimeID = reader.GetInt32(0);
                    a.Title = reader.GetString(1);
                    a.Description = reader.IsDBNull(2) ? null : reader.GetString(2);
                    a.Episodes = reader.GetInt32(3);
                    a.ReleaseYear = reader.IsDBNull(4) ? null : reader.GetInt32(4);
                    a.Rating = reader.IsDBNull(5) ? null : reader.GetDecimal(5);
                    a.StudioID = reader.IsDBNull(6) ? null : reader.GetInt32(6);
                    anime.Add(a);
                }
                return anime;   
        }
    }

        public Anime? GetAnimeById(int animeId)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "SELECT * FROM Anime WHERE AnimeID = @AnimeID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@AnimeID", animeId);
                SqlDataReader reader = cmd.ExecuteReader();
                if (reader.Read())
                {
                    Anime a = new Anime();
                    a.AnimeID = reader.GetInt32(0);
                    a.Title = reader.GetString(1);
                    a.Description = reader.IsDBNull(2) ? null : reader.GetString(2);
                    a.Episodes = reader.GetInt32(3);
                    a.ReleaseYear = reader.IsDBNull(4) ? null : reader.GetInt32(4);
                    a.Rating = reader.IsDBNull(5) ? null : reader.GetDecimal(5);
                    a.StudioID = reader.IsDBNull(6) ? null : reader.GetInt32(6);
                    return a;
                }
                return null;
            }
        }
        //Insertion

        public void InsertAnime(Anime anime)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "INSERT INTO Anime (Title, Description, Episodes, ReleaseYear, Rating, StudioID) VALUES (@Title, @Description, @Episodes, @ReleaseYear, @Rating, @StudioID)";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@Title", anime.Title);
                cmd.Parameters.AddWithValue("@Description", (object)anime.Description ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Episodes", anime.Episodes);
                cmd.Parameters.AddWithValue("@ReleaseYear", (object)anime.ReleaseYear ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Rating", (object)anime.Rating ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@StudioID", (object)anime.StudioID ?? DBNull.Value);
                cmd.ExecuteNonQuery();
            }
        }

        //Update
        public void UpdateAnime(Anime anime)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "UPDATE Anime SET Title=@Title, Description=@Description, Episodes=@Episodes, ReleaseYear=@ReleaseYear, Rating=@Rating, StudioID=@StudioID WHERE AnimeID=@AnimeID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@Title", anime.Title);
                cmd.Parameters.AddWithValue("@Description", (object)anime.Description ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Episodes", anime.Episodes);
                cmd.Parameters.AddWithValue("@ReleaseYear", (object)anime.ReleaseYear ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Rating", (object)anime.Rating ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@StudioID", (object)anime.StudioID ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@AnimeID", anime.AnimeID);
                cmd.ExecuteNonQuery();
            }
        }
        //Delete
        public void DeleteAnime(int animeID)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "DELETE FROM Anime WHERE AnimeID=@AnimeID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@AnimeID", animeID);
                cmd.ExecuteNonQuery();
            }

        }
}
}
