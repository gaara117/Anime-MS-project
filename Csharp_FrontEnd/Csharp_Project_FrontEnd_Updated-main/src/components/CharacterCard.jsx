import { Link } from 'react-router-dom';
import { getPosterTheme } from '../utils/posterTheme';
import { useAuth } from '../context/AuthContext';

// Kaad Tailwind ah oo loo isticmaalo Character.jsx iyo MyFavorites.jsx —
// haddii ImageUrl la siiyay wax sawir ah waa la muujiyaa, haddii kalese
// waxaa la sameeyaa "poster" gradient ah oo ku salaysan magaca (isla habka
// AnimePoster.jsx ee anime-yada).
//
// Admin: wuxuu arkaa Edit/Delete (onEdit/onDelete), MA arko favorite button-ka.
// User: wuxuu arkaa favorite button-ka oo kaliya (onToggleFavorite).
export default function CharacterCard({ character, isFavorite, onToggleFavorite, onEdit, onDelete, busy }) {
  const { isAdmin } = useAuth();
  const theme = getPosterTheme(character.name);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-sm transition hover:shadow-lg hover:-translate-y-0.5">
      <div
        className="relative flex h-44 items-center justify-center overflow-hidden"
        style={!character.imageUrl ? { background: theme.gradient } : undefined}
      >
        {character.imageUrl ? (
          <img src={character.imageUrl} alt={character.name} className="h-full w-full object-cover" />
        ) : (
          <span className="font-display text-4xl font-bold text-white/90">
            {(character.name || '?').charAt(0).toUpperCase()}
          </span>
        )}

        {character.role && (
          <span className="absolute left-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-xs font-medium text-white backdrop-blur">
            {character.role}
          </span>
        )}

        {!isAdmin && onToggleFavorite && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onToggleFavorite(character)}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full text-lg backdrop-blur transition ${
              isFavorite ? 'bg-accent text-white' : 'bg-black/40 text-white hover:bg-black/60'
            } disabled:opacity-50`}
          >
            {isFavorite ? '♥' : '♡'}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="font-display text-sm font-semibold text-ink">{character.name}</h3>
        {isAdmin ? (
          <span className="text-xs text-muted">{character.animeTitle}</span>
        ) : (
          <Link
            to={`/dashboard/anime-browse/${character.animeID}`}
            className="text-xs text-muted hover:text-accent hover:underline"
          >
            {character.animeTitle}
          </Link>
        )}
        {character.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-2">{character.description}</p>
        )}

        {isAdmin && (onEdit || onDelete) && (
          <div className="mt-2 flex gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(character)}
                className="flex-1 rounded-md border border-border px-2 py-1 text-xs font-medium text-ink transition hover:border-accent hover:text-accent"
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onDelete(character)}
                className="flex-1 rounded-md border border-danger px-2 py-1 text-xs font-medium text-danger transition hover:bg-danger hover:text-white disabled:opacity-50"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
