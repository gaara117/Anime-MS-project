import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getAllAnime } from '../api/animeApi';
import { getAllGenres } from '../api/genreApi';
import { getAllStudios } from '../api/studioApi';
import { getAllAnimeGenre } from '../api/animeGenreApi';
import { getFavoritesByUser, addFavorite, removeFavorite } from '../api/favoriteApi';
import { getReviewsByAnime, addReview, deleteReview } from '../api/reviewApi';
import { buildAnimeCatalog } from '../utils/animeUtils';
import { getYoutubeEmbedUrl } from '../utils/trailerStorage';
import { useAuth } from '../context/AuthContext';
import AnimePoster from '../components/AnimePoster';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

export default function AnimeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [anime, setAnime] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [favoriteEntry, setFavoriteEntry] = useState(null); 
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 8, comment: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const animeID = Number(id);

  const loadAnime = () => {
    setLoading(true);
    Promise.all([getAllAnime(), getAllGenres(), getAllStudios(), getAllAnimeGenre()])
      .then(([a, g, s, links]) => {
        const builtCatalog = buildAnimeCatalog(a.data, g.data, s.data, links.data);
        setCatalog(builtCatalog);
        const found = builtCatalog.find((item) => item.animeID === animeID);
        if (!found) {
          setError('This anime could not be found.');
        } else {
          setAnime(found);
        }
      })
      .catch(() => setError('Could not load this anime. Please make sure the backend is running.'))
      .finally(() => setLoading(false));
  };

  const loadFavoriteStatus = () => {
    if (!user) return;
    getFavoritesByUser(user.userID)
      .then((res) => {
        const match = res.data.find((f) => f.animeID === animeID);
        setFavoriteEntry(match || null);
      })
      .catch(() => setFavoriteEntry(null));
  };

  const loadReviews = () => {
    setReviewsLoading(true);
    getReviewsByAnime(animeID)
      .then((res) => setReviews(res.data || []))
      .catch(() => setReviews([]))
      .finally(() => setReviewsLoading(false));
  };

  useEffect(() => {
    loadAnime();
    loadFavoriteStatus();
    loadReviews();

  }, [animeID]);

  const toggleFavorite = async () => {
    if (!user) return;
    setFavoriteBusy(true);
    try {
      if (favoriteEntry) {
        await removeFavorite(favoriteEntry.favoriteID);
        setFavoriteEntry(null);
      } else {
        await addFavorite(user.userID, animeID);
        loadFavoriteStatus();
      }
    } catch {
      setError('Could not update your favorites right now.');
    } finally {
      setFavoriteBusy(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSubmitting(true);
    
    try {
      await addReview({
        userID: Number(user?.userID) || 1, 
        animeID: Number(animeID),
        rating: Number(reviewForm.rating) || 8,
        comment: reviewForm.comment || "Nice Anime",
        reviewDate: new Date().toISOString(),
      });
      
      setReviewForm({ rating: 8, comment: '' });
      loadReviews(); 
    } catch (err) {
      // KAN AYAA TOOS U SOO QABANAYA ERROR-KA SERVER-KA AMA DATABASE-KA KA SOO DHACAYA
      const serverError = err?.response?.data?.message || err?.response?.data || err?.message;
      
      // Haddii uu error-ku yahay Object, u beddel qoraal caadi ah
      const errorString = typeof serverError === 'object' ? JSON.stringify(serverError) : serverError;
      
      setReviewError(`Cilada dhabta ah: ${errorString}`);
    } finally {
      setReviewSubmitting(false);
    }
};

  const handleDeleteReview = async (reviewID) => {
    try {
      await deleteReview(reviewID);
      loadReviews();
    } catch {
      setReviewError('Could not delete this review.');
    }
  };

  const handleReviewUpdate = async (reviewID, editForm) => {
    setReviewSubmitting(true);
    setReviewError('');
    
    try {
      // Waxaan wacaynaa API-ga PUT ee Backend-ka
      // Iska hubi URL-kaaga saxda ah (Tusaale: http://localhost:7206)
      await axios.put(`http://localhost:7206/api/[controller]/${reviewID}`, {
        reviewID: Number(reviewID),
        userID: Number(user?.userID) || 1, // Badbaadadii aan u sameynay UserID-ga
        animeID: Number(animeID),          // ID-ga anime-ka uu hadda daawanayo
        rating: Number(editForm.rating),   // Dhibcaha cusub ee uu doonayo
        comment: editForm.comment,         // Faallada cusub
        reviewDate: new Date().toISOString(),
      });

      // 1. Dib u soo load-garee shaashadda si uu isbeddelka cusub u muuqdo
      loadReviews(); 
      
      // 2. Halkan geli haddii aad leedahay state aad ku xirto qaabka Edit-ka (Tusaale: setIsEditing(null))
      alert("Review-gii waa la update-gareeyay!");
      
    } catch (err) {
      console.error("Cilada Update-ka:", err.response?.data);
      setReviewError('Ma suurtagalin in review-ga la update-gareeyo. Fadlan dib u tijaabi.');
    } finally {
      setReviewSubmitting(false);
    }
};

  // "You May Like" — waxaan xisaabinaynaa client-side, isticmaalno catalog-ka
  // horey loo soo qaaday (buildAnimeCatalog), aan u baahnayn wax backend
  // endpoint cusub. Waxaan doorbidaynaa anime-yada wadaaga genre-yada ugu
  // badan anime-gan, kadibna Rating-ka.
  const recommendations = useMemo(() => {
    if (!anime || catalog.length === 0) return [];
    const currentGenreIDs = new Set(anime.genreIDs || []);
    if (currentGenreIDs.size === 0) return [];

    return catalog
      .filter((item) => item.animeID !== animeID)
      .map((item) => {
        const sharedGenres = (item.genreIDs || []).filter((id) => currentGenreIDs.has(id)).length;
        return { ...item, sharedGenres };
      })
      .filter((item) => item.sharedGenres > 0)
      .sort((a, b) => b.sharedGenres - a.sharedGenres || (b.rating ?? 0) - (a.rating ?? 0))
      .slice(0, 6);
  }, [anime, catalog, animeID]);

  if (loading) return <Loader label="Loading anime details..." />;

  if (error || !anime) {
    return (
      <div>
        <Alert message={error || 'Anime not found.'} />
        <button className="btn btn--ghost" onClick={() => navigate(-1)}>Go back</button>
      </div>
    );
  }

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="details-page">
      <Link to="/dashboard/anime-browse" className="details-back">&larr; Back to directory</Link>

      <div className="details-hero">
        <AnimePoster anime={anime} size="lg" />
        <div className="details-hero__info">
          <h1>{anime.title}</h1>
          <p className="details-hero__meta">
            {anime.releaseYear} · {anime.studioName || 'Unknown studio'} · {anime.episodes} episodes
          </p>
          <div className="details-hero__tags">
            {anime.genreNames?.map((g) => <span className="tag" key={g}>{g}</span>)}
          </div>
          <div className="details-hero__ratings">
            <span className="details-hero__rating-pill">⭐ {anime.rating ?? '—'} official</span>
            {averageRating && <span className="details-hero__rating-pill">👥 {averageRating} community ({reviews.length})</span>}
          </div>

          <div className="details-hero__actions">
            {anime.trailerUrl && (
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setTrailerOpen(true)}
              >
                ▶ Watch Trailer
              </button>
            )}

            {user && (
              <button
                className={`btn ${favoriteEntry ? 'btn--danger' : 'btn--primary'}`}
                disabled={favoriteBusy}
                onClick={toggleFavorite}
              >
                {favoriteBusy ? 'Please wait...' : favoriteEntry ? '♥ Remove from Favorites' : '♡ Add to Favorites'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="panel">
        <h2 className="panel__title">Synopsis</h2>
        <p className="details-description">{anime.description || 'No description available.'}</p>
        <Link
          to={`/dashboard/characters?anime=${anime.animeID}`}
          className="mt-3 inline-flex w-fit items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm font-medium text-ink transition hover:border-accent hover:text-accent"
        >
          View characters →
        </Link>
      </div>

      {recommendations.length > 0 && (
        <div className="panel">
          <h2 className="panel__title">You May Like</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {recommendations.map((rec) => (
              <Link
                key={rec.animeID}
                to={`/dashboard/anime-browse/${rec.animeID}`}
                className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-sm transition hover:shadow-lg hover:-translate-y-0.5"
              >
                <AnimePoster anime={rec} size="md" />
                <div className="flex flex-col gap-0.5 p-2">
                  <h3 className="truncate font-display text-xs font-semibold text-ink">{rec.title}</h3>
                  <p className="text-[11px] text-muted">⭐ {rec.rating ?? '—'}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="panel">
        <h2 className="panel__title">Reviews</h2>
        <Alert message={reviewError} />

        {user && !isAdmin && (
          <form className="review-form" onSubmit={handleReviewSubmit}>
            <label className="field">
              <span className="field__label">Your rating (1-10)</span>
              <input
                type="number" min="1" max="10" step="0.5"
                className="field__input"
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                required
              />
            </label>
            <label className="field field--span2">
              <span className="field__label">Comment</span>
              <textarea
                className="field__input" rows={3}
                placeholder="What did you think of this anime?"
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                required
              />
            </label>
            <button type="submit" className="btn btn--primary" disabled={reviewSubmitting}>
              {reviewSubmitting ? 'Posting...' : 'Post Review'}
            </button>
          </form>
        )}

        {reviewsLoading ? (
          <Loader label="Loading reviews..." />
        ) : reviews.length === 0 ? (
          <p className="empty-state">No reviews yet — be the first to share your thoughts!</p>
        ) : (
          <div className="review-list">
            {reviews.map((r) => (
              <div className="review-item" key={r.reviewID}>
                <div className="review-item__top">
                  <span className="review-item__rating">⭐ {r.rating}</span>
                  <span className="review-item__date">{new Date(r.reviewDate).toLocaleDateString()}</span>
                  {(user?.userID === r.userID || isAdmin) && (
                    <button className="btn btn--sm btn--danger-ghost" onClick={() => handleDeleteReview(r.reviewID)}>
                      Delete
                    </button>
                  )}
                </div>
                <p className="review-item__comment">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {trailerOpen && (
        <div className="modal-overlay" onClick={() => setTrailerOpen(false)}>
          <div className="modal modal--wide trailer-modal" onClick={(e) => e.stopPropagation()}>
            <div className="trailer-modal__header">
              <h3 className="modal__title">{anime.title} — Trailer</h3>
              <button
                type="button"
                className="btn btn--sm btn--ghost"
                onClick={() => setTrailerOpen(false)}
                aria-label="Close trailer"
              >
                ✕ Close
              </button>
            </div>

            {getYoutubeEmbedUrl(anime.trailerUrl) ? (
              <div className="trailer-modal__player">
                <iframe
                  src={getYoutubeEmbedUrl(anime.trailerUrl)}
                  title={`${anime.title} trailer`}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="trailer-modal__fallback">
                <p>This trailer link can't be embedded here.</p>
                <a className="btn btn--primary" href={anime.trailerUrl} target="_blank" rel="noopener noreferrer">
                  Open trailer in a new tab
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
