using AnimeManagementSystem.Modal;
using Microsoft.Data.SqlClient;

namespace AnimeManagementSystem.Repository
{
    public class ReviewRepo
    {
        string connString = "data source=Shafie-DESKTOP\\SQLEXPRESS;initial catalog=AnimeManagementSystem;integrated security=True;Encrypt=False";

        public List<ReviewModal> GetReviewsByAnimeID(int animeID)
        {
            List<ReviewModal> reviews = new List<ReviewModal>();
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT * FROM Reviews WHERE AnimeID = @AnimeID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@AnimeID", animeID);
                SqlDataReader reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    reviews.Add(MapReview(reader));
                }
            }
            return reviews;
        }

        public List<ReviewModal> GetAllReviews()
        {
            List<ReviewModal> reviews = new List<ReviewModal>();
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "SELECT * FROM Reviews";
                SqlCommand cmd = new SqlCommand(query, conn);
                SqlDataReader reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    reviews.Add(MapReview(reader));
                }
            }
            return reviews;
        }

        // Helper Method si aan koodka u soo celcelin (Clean Code)
        private ReviewModal MapReview(SqlDataReader reader)
        {
            return new ReviewModal
            {
                ReviewID = reader.GetInt32(0),
                UserID = reader.GetInt32(1),
                AnimeID = reader.GetInt32(2),
                Rating = reader.GetDecimal(3),
                Comment = reader.IsDBNull(4) ? null : reader.GetString(4),
                ReviewDate = reader.GetDateTime(5)
            };
        }

        public void AddReview(ReviewModal review)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "INSERT INTO Reviews (UserID, AnimeID, Rating, Comment, ReviewDate) VALUES (@UserID, @AnimeID, @Rating, @Comment, @ReviewDate)";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@UserID", review.UserID);
                cmd.Parameters.AddWithValue("@AnimeID", review.AnimeID);
                cmd.Parameters.AddWithValue("@Rating", review.Rating);
                cmd.Parameters.AddWithValue("@Comment", (object)review.Comment ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@ReviewDate", review.ReviewDate);
                cmd.ExecuteNonQuery();
            }
        }

        public void UpdateReview(ReviewModal review)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "UPDATE Reviews SET Rating = @Rating, Comment = @Comment, ReviewDate = @ReviewDate WHERE ReviewID = @ReviewID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@ReviewID", review.ReviewID);
                cmd.Parameters.AddWithValue("@Rating", review.Rating);
                cmd.Parameters.AddWithValue("@Comment", (object)review.Comment ?? DBNull.Value);
                cmd.Parameters.AddWithValue("@ReviewDate", review.ReviewDate);
                cmd.ExecuteNonQuery();
            }
        }

        public void DeleteReview(int reviewID)
        {
            using (SqlConnection conn = new SqlConnection(connString))
            {
                conn.Open();
                string query = "DELETE FROM Reviews WHERE ReviewID = @ReviewID";
                SqlCommand cmd = new SqlCommand(query, conn);
                cmd.Parameters.AddWithValue("@ReviewID", reviewID);
                cmd.ExecuteNonQuery();
            }
        }
    }
}