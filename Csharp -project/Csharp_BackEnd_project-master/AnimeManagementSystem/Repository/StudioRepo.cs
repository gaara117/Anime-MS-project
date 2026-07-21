using AnimeManagementSystem.Modal;
using Microsoft.Data.SqlClient;

namespace AnimeManagementSystem.Repository
{
    public class StudioRepo
    {
        String connString = "data source=Shafie-DESKTOP\\SQLEXPRESS;initial catalog=AnimeManagementSystem;integrated security=True;Encrypt=False";

        public List<StudioModal> GetStudios()
        {
            List<StudioModal> studios = new List<StudioModal>();
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "SELECT * FROM Studios";
                SqlCommand cmd = new SqlCommand(query, conn);
                SqlDataReader reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    StudioModal s = new StudioModal();
                    s.StudioID = reader.GetInt32(0);
                    s.StudioName = reader.GetString(1);
                    s.FoundedYear = reader.IsDBNull(2) ? null : reader.GetInt32(2);
                    s.Country = reader.GetString(3);
                    studios.Add(s);
                }
                return studios;
            }
        }

        public StudioModal? GetStudioById(int studioId)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "SELECT * FROM Studios WHERE StudioID = @StudioID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@StudioID", studioId);
                SqlDataReader reader = cmd.ExecuteReader();
                if (reader.Read())
                {
                    StudioModal s = new StudioModal();
                    s.StudioID = reader.GetInt32(0);
                    s.StudioName = reader.GetString(1);
                    s.FoundedYear = reader.IsDBNull(2) ? null : reader.GetInt32(2);
                    s.Country = reader.GetString(3);
                    return s;
                }
                return null;
            }
        }

        //Insertion
        public void InsertStudio(StudioModal studio)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "INSERT INTO Studios (StudioName, FoundedYear, Country) VALUES (@StudioName, @FoundedYear, @Country)";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@StudioName", studio.StudioName);
                cmd.Parameters.AddWithValue("@FoundedYear", (object?)studio.FoundedYear ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Country", studio.Country);
                cmd.ExecuteNonQuery();
            }
        }

        //Update
        public void UpdateStudio(StudioModal studio)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "UPDATE Studios SET StudioName = @StudioName, FoundedYear = @FoundedYear, Country = @Country WHERE StudioID = @StudioID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@StudioName", studio.StudioName);
                cmd.Parameters.AddWithValue("@FoundedYear", (object?)studio.FoundedYear ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Country", studio.Country);
                cmd.Parameters.AddWithValue("@StudioID", studio.StudioID);
                cmd.ExecuteNonQuery();
            }
        }

        //Delete
        public void DeleteStudio(int studioID)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                String query = "DELETE FROM Studios WHERE StudioID = @StudioID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@StudioID", studioID);
                cmd.ExecuteNonQuery();
            }
        }


    }
}
