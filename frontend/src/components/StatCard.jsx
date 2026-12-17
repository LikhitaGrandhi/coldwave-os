
function StatCard({ title, value, subtitle, color }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <p>{title}</p>
        <span className={`stat-indicator ${color}`}></span>
      </div>

      <h2>{value}</h2>
      <p className="stat-subtitle">{subtitle}</p>
    </div>
  );
}

export default StatCard;
