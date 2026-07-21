using AnimeManagementSystem.Modal;
using AnimeManagementSystem.Repository;
using Microsoft.AspNetCore.Mvc;

namespace AnimeManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReviewController : ControllerBase
    {
        private readonly ReviewRepo _reviewRepo = new ReviewRepo();

        // 1. Soo qaad dhammaan Reviews-ka
        [HttpGet]
        public IActionResult GetAllReviews()
        {
            var reviews = _reviewRepo.GetAllReviews();
            return Ok(reviews ?? new List<ReviewModal>());
        }

        // 2. Soo qaad Reviews-ka Anime gaar ah
        [HttpGet("{animeID}")]
        public IActionResult GetReviewsByAnimeID(int animeID)
        {
            var reviews = _reviewRepo.GetReviewsByAnimeID(animeID);
            return Ok(reviews ?? new List<ReviewModal>());
        }

        // 3. Ku dar Review cusub (Waa la fududeeyay)
        [HttpPost]
        public IActionResult AddReview([FromBody] ReviewModal review)
        {
            if (review == null) return BadRequest(new { message = "Xogta waa maran tahay!" });

            // Badbaado: Haddii UserID uu 0 yahay (oo qofku uusan login ahayn), ka dhig 1 si barnaamijku uusan u crash-garayn
            if (review.UserID == 0)
            {
                review.UserID = 1;
            }

            review.ReviewDate = DateTime.Now;
            _reviewRepo.AddReview(review);

            return Ok(new { message = "Review-gii waa la keydiyay!" });
        }

        // 4. Delete Review
        [HttpDelete("{reviewID}")]
        public IActionResult DeleteReview(int reviewID)
        {
            _reviewRepo.DeleteReview(reviewID);
            return Ok(new { message = "Review-gii waa la tirtiray!" });
        }
    }
}