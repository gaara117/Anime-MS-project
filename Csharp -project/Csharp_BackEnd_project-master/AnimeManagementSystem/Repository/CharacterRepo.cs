using AnimeManagementSystem.Modal;
using Microsoft.Data.SqlClient;

namespace AnimeManagementSystem.Repository
{
    public class CharacterRepo
    {
        string connString = "data source=Shafie-DESKTOP\\SQLEXPRESS;initial catalog=AnimeManagementSystem;integrated security=True;Encrypt=False";

        private Character Map(SqlDataReader reader) => new Character
        {
            CharacterID = reader.GetInt32(0),
            Name = reader.GetString(1),
            Description = reader.IsDBNull(2) ? null : reader.GetString(2),
            Role = reader.IsDBNull(3) ? null : reader.GetString(3),
            ImageUrl = reader.IsDBNull(4) ? null : reader.GetString(4),
            AnimeID = reader.GetInt32(5),
        };

        public List<Character> GetAllCharacters()
        {
            List<Character> characters = new List<Character>();
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT CharacterID, Name, Description, Role, ImageUrl, AnimeID FROM Characters";
                SqlCommand cmd = new SqlCommand(query, conn);
                SqlDataReader reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    characters.Add(Map(reader));
                }
            }
            return characters;
        }

        public Character? GetCharacterById(int characterId)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT CharacterID, Name, Description, Role, ImageUrl, AnimeID FROM Characters WHERE CharacterID = @CharacterID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@CharacterID", characterId);
                SqlDataReader reader = cmd.ExecuteReader();
                if (reader.Read())
                {
                    return Map(reader);
                }
            }
            return null;
        }

        public List<Character> GetCharactersByAnimeId(int animeId)
        {
            List<Character> characters = new List<Character>();
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT CharacterID, Name, Description, Role, ImageUrl, AnimeID FROM Characters WHERE AnimeID = @AnimeID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@AnimeID", animeId);
                SqlDataReader reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    characters.Add(Map(reader));
                }
            }
            return characters;
        }

        public void InsertCharacter(Character character)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "INSERT INTO Characters (Name, Description, Role, ImageUrl, AnimeID) VALUES (@Name, @Description, @Role, @ImageUrl, @AnimeID)";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@Name", character.Name);
                cmd.Parameters.AddWithValue("@Description", (object?)character.Description ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Role", (object?)character.Role ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@ImageUrl", (object?)character.ImageUrl ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@AnimeID", character.AnimeID);
                cmd.ExecuteNonQuery();
            }
        }

        public void UpdateCharacter(Character character)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "UPDATE Characters SET Name=@Name, Description=@Description, Role=@Role, ImageUrl=@ImageUrl, AnimeID=@AnimeID WHERE CharacterID=@CharacterID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@Name", character.Name);
                cmd.Parameters.AddWithValue("@Description", (object?)character.Description ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@Role", (object?)character.Role ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@ImageUrl", (object?)character.ImageUrl ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@AnimeID", character.AnimeID);
                cmd.Parameters.AddWithValue("@CharacterID", character.CharacterID);
                cmd.ExecuteNonQuery();
            }
        }

        public void DeleteCharacter(int characterId)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "DELETE FROM Characters WHERE CharacterID=@CharacterID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@CharacterID", characterId);
                cmd.ExecuteNonQuery();
            }
        }
    }
}
