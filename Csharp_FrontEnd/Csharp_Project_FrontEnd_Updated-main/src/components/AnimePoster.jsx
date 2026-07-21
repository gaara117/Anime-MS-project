import { getPosterTheme } from '../utils/posterTheme';

const posterImages = {
  'attack on titan': 'https://i.pinimg.com/736x/67/b6/90/67b690140f09b858dd942c7a35e434e2.jpg',
  'ataack on titan': 'https://i.pinimg.com/736x/67/b6/90/67b690140f09b858dd942c7a35e434e2.jpg',
  naruto: 'https://i.pinimg.com/736x/a8/4e/79/a84e79ad5d11991ee4a827ebd3284d70.jpg',
  'black clover': 'https://i.pinimg.com/736x/27/dd/a6/27dda6bb9b3f27ebf2ee9bd5dd9ac6cd.jpg',
};

const normalizeTitle = (title = '') => title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export default function AnimePoster({ anime, size = 'md' }) {
  const theme = getPosterTheme(anime.title);
  const posterImage = anime.posterUrl || posterImages[normalizeTitle(anime.title)] || null;

  return (
    <div className={`poster poster--${size}${posterImage ? ' poster--image' : ''}`} style={!posterImage ? { background: theme.gradient } : undefined}>
      {posterImage ? (
        <img className="poster__image" src={posterImage} alt={anime.title} />
      ) : (
        <svg className="poster__glyph" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
          <path d={theme.glyph} />
        </svg>
      )}
      <div className="poster__shine" />
      <div className="poster__top-row">
        <span className="poster__badge">⭐ {anime.rating ?? '—'}</span>
        <span className="poster__badge">{anime.episodes} EP</span>
      </div>
      <div className="poster__bottom">
        <span className="poster__initial">{(anime.title || '?').charAt(0).toUpperCase()}</span>
      </div>
    </div>
  );
}
