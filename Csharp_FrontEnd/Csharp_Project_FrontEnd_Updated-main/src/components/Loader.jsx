export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="loader">
      <div className="loader__ring" />
      <span>{label}</span>
    </div>
  );
}
