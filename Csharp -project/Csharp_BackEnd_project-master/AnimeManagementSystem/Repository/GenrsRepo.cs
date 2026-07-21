using AnimeManagementSystem.Modal;
using Microsoft.Data.SqlClient;

namespace AnimeManagementSystem.Repository
{
    public class GenrsRepo
    {
        String connString = "data source=Shafie-DESKTOP\\SQLEXPRESS;initial catalog=AnimeManagementSystem;integrated security=True;Encrypt=False";

        public List<Genrs> GetGenres()
        {
            List<Genrs> genres = new List<Genrs>();
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "SELECT * FROM Genres";
                SqlCommand cmd = new SqlCommand(query, conn);
                SqlDataReader reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    Genrs g = new Genrs();
                    g.GenreID = reader.GetInt32(0);
                    g.GenreName = reader.GetString(1);
                    genres.Add(g);
                }
                return genres;
            }
        }

        public Genrs? GetGenreById(int genreId)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "SELECT * FROM Genres WHERE GenreID = @GenreID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@GenreID", genreId);
                SqlDataReader reader = cmd.ExecuteReader();
                if (reader.Read())
                {
                    Genrs g = new Genrs();
                    g.GenreID = reader.GetInt32(0);
                    g.GenreName = reader.GetString(1);
                    return g;
                }
                return null;
            }
        }


        //Insertion
        public void InsertGenre(Genrs genre)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "INSERT INTO Genres (GenreName) VALUES (@GenreName)";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@GenreName", genre.GenreName);
                cmd.ExecuteNonQuery();
            }
        }

        //Update
        public void UpdateGenre(Genrs genre)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "UPDATE Genres SET GenreName = @GenreName WHERE GenreID = @GenreID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@GenreName", genre.GenreName);
                cmd.Parameters.AddWithValue("@GenreID", genre.GenreID);
                cmd.ExecuteNonQuery();
            }
        }

        //Delete

        public void DeleteGenre(int genreID)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "DELETE FROM Genres WHERE GenreID = @GenreID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@GenreID", genreID);
                cmd.ExecuteNonQuery();
            }
        }
    }
}
