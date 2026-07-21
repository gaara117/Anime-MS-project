import { Link } from 'react-router-dom';

export default function Unauthorized() {
  return (
    <div className="unauthorized-page">
      <div className="unauthorized-card">
        <span className="unauthorized-card__code">403</span>
        <h1>Access Denied</h1>
        <p>
          You don't have permission to view this page. This area is reserved for
          administrators only.
        </p>
        <Link to="/dashboard" className="btn btn--primary">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
