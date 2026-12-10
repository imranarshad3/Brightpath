import Icon from './Icons';

export default function StatCard({ icon = 'chart', tone = 'purple', tile, label, value, delta, down, deltaType }) {
  const isDown = down || deltaType === 'down';
  return (
    <div className="card stat-card">
      <div className={`stat-icon ${tile || `tile-${tone}`}`} aria-hidden="true">
        <Icon name={icon} size={22} />
      </div>
      <span className="stat-label">{label}</span>
      <b className="num">{value}</b>
      {delta && <span className={`delta num ${isDown ? 'down' : 'up'}`}>{delta}</span>}
    </div>
  );
}
