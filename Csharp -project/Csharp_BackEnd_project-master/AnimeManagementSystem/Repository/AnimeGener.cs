using AnimeManagementSystem.Modal;
using Microsoft.Data.SqlClient;

namespace AnimeManagementSystem.Repository
{
    public class AnimeGener
    {
        String connString = "Data Source=Shafie-DESKTOP\\SQLEXPRESS;Initial Catalog=AnimeManagementSystem;Integrated Security=True;TrustServerCertificate=True";


        public List<AnimeGenre> GetAnimeGener()
        {
            List<AnimeGenre> animeGenerList = new List<AnimeGenre>();

            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();

                // Waxaan ku darnay 'INNER JOIN Studios s' dhamaadka query-ga
                string query = @"
            SELECT ag.AnimeID, ag.GenreID, 
                   a.Title AS AnimeTitle, a.Description AS AnimeDesc, 
                   a.Episodes, a.ReleaseYear, a.Rating, a.StudioID,
                   g.GenreName,
                   s.StudioName, s.FoundedYear, s.Country
            FROM AnimeGenres ag
            INNER JOIN Anime a ON ag.AnimeID = a.AnimeID
            INNER JOIN Genres g ON ag.GenreID = g.GenreID
            LEFT JOIN Studios s ON a.StudioID = s.StudioID"; // LEFT JOIN si hadduu Studio jirinna uusan koodku u istaagin

                SqlCommand cmd = new SqlCommand(query, conn);
                SqlDataReader reader = cmd.ExecuteReader();

                while (reader.Read())
                {
                    AnimeGenre animeGener = new AnimeGenre();
                    animeGener.AnimeID = Convert.ToInt32(reader["AnimeID"]);
                    animeGener.GenreID = Convert.ToInt32(reader["GenreID"]);

                    animeGener.Anime = new Anime
                    {
                        AnimeID = animeGener.AnimeID,
                        Title = reader["AnimeTitle"].ToString(),
                        Description = reader["AnimeDesc"].ToString(),
                        Episodes = reader["Episodes"] != DBNull.Value ? Convert.ToInt32(reader["Episodes"]) : 0,
                        ReleaseYear = reader["ReleaseYear"] != DBNull.Value ? Convert.ToInt32(reader["ReleaseYear"]) : 0,
                        Rating = reader["Rating"] != DBNull.Value ? Convert.ToDecimal(reader["Rating"]) : 0.0m,
                        StudioID = reader["StudioID"] != DBNull.Value ? Convert.ToInt32(reader["StudioID"]) : (int?)null
                    };

                    // Halkan waxaan ku dhisaynaa Studio-gii null-ka ahaa!
                    if (reader["StudioID"] != DBNull.Value)
                    {
                        animeGener.Anime.Studio = new StudioModal
                        {
                            StudioID = Convert.ToInt32(reader["StudioID"]),
                            StudioName = reader["StudioName"].ToString(),
                            FoundedYear = reader["FoundedYear"] != DBNull.Value ? Convert.ToInt32(reader["FoundedYear"]) : 0,
                            Country = reader["Country"].ToString()
                        };
                    }

                    animeGener.Genre = new Genrs
                    {
                        GenreID = animeGener.GenreID,
                        GenreName = reader["GenreName"].ToString()
                    };

                    animeGenerList.Add(animeGener);
                }
            }

            return animeGenerList;
        }

        // Get by AnimeID
        public List<AnimeGenre> GetAnimeGenerByAnimeId(int animeId)
        {
            List<AnimeGenre> animeGenerList = new List<AnimeGenre>();

            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();

                string query = @"
            SELECT ag.AnimeID, ag.GenreID, 
                   a.Title AS AnimeTitle, a.Description AS AnimeDesc, 
                   a.Episodes, a.ReleaseYear, a.Rating, a.StudioID,
                   g.GenreName,
                   s.StudioName, s.FoundedYear, s.Country
            FROM AnimeGenres ag
            INNER JOIN Anime a ON ag.AnimeID = a.AnimeID
            INNER JOIN Genres g ON ag.GenreID = g.GenreID
            LEFT JOIN Studios s ON a.StudioID = s.StudioID
            WHERE ag.AnimeID = @AnimeID";

                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@AnimeID", animeId);
                SqlDataReader reader = cmd.ExecuteReader();

                while (reader.Read())
                {
                    AnimeGenre animeGener = new AnimeGenre();
                    animeGener.AnimeID = Convert.ToInt32(reader["AnimeID"]);
                    animeGener.GenreID = Convert.ToInt32(reader["GenreID"]);

                    animeGener.Anime = new Anime
                    {
                        AnimeID = animeGener.AnimeID,
                        Title = reader["AnimeTitle"].ToString(),
                        Description = reader["AnimeDesc"].ToString(),
                        Episodes = reader["Episodes"] != DBNull.Value ? Convert.ToInt32(reader["Episodes"]) : 0,
                        ReleaseYear = reader["ReleaseYear"] != DBNull.Value ? Convert.ToInt32(reader["ReleaseYear"]) : 0,
                        Rating = reader["Rating"] != DBNull.Value ? Convert.ToDecimal(reader["Rating"]) : 0.0m,
                        StudioID = reader["StudioID"] != DBNull.Value ? Convert.ToInt32(reader["StudioID"]) : (int?)null
                    };

                    if (reader["StudioID"] != DBNull.Value)
                    {
                        animeGener.Anime.Studio = new StudioModal
                        {
                            StudioID = Convert.ToInt32(reader["StudioID"]),
                            StudioName = reader["StudioName"].ToString(),
                            FoundedYear = reader["FoundedYear"] != DBNull.Value ? Convert.ToInt32(reader["FoundedYear"]) : 0,
                            Country = reader["Country"].ToString()
                        };
                    }

                    animeGener.Genre = new Genrs
                    {
                        GenreID = animeGener.GenreID,
                        GenreName = reader["GenreName"].ToString()
                    };

                    animeGenerList.Add(animeGener);
                }
            }

            return animeGenerList;
        }

        //insertion

        public void InsertAnimeGener(AnimeGenre anime)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();

                // HALKAN KA BEDDEL: 'AnimeGener' ka dhig 'AnimeGenres'
                string query = "INSERT INTO AnimeGenres (AnimeID, GenreID) VALUES (@AnimeID, @GenreID)";

                SqlCommand cmd = new SqlCommand(query, conn);

                cmd.Parameters.AddWithValue("@AnimeID", anime.AnimeID);
                cmd.Parameters.AddWithValue("@GenreID", anime.GenreID);

                cmd.ExecuteNonQuery();
            }
        }

        //update

        public void UpdateAnimeGener(AnimeGenre anime)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "UPDATE AnimeGenres SET GenreID = @GenreID WHERE AnimeID = @AnimeID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@AnimeID", anime.AnimeID);
                cmd.Parameters.AddWithValue("@GenreID", anime.GenreID);
                cmd.ExecuteNonQuery();
            }
        }

        //delete
        public void DeleteAnimeGener(int animeID, int genreId)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "DELETE FROM AnimeGenres WHERE AnimeID = @AnimeID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@AnimeID", animeID);
                cmd.ExecuteNonQuery();
            }

        }
}
}
