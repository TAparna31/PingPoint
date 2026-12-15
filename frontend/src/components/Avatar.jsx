import { getAvatarColor, getInitials } from '../utils/formatters';

export default function Avatar({
  name,
  src,
  size = 42,
  isOnline,
  showPresence = false,
}) {
  const bg = getAvatarColor(name);

  return (
    <div
      className="pp-avatar"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.38),
        backgroundColor: src ? 'transparent' : bg,
      }}
    >
      {src ? <img src={src} alt={name || 'User avatar'} /> : getInitials(name)}
      {showPresence && (
        <span
          className={`pp-presence-dot ${isOnline ? 'online' : ''}`}
          title={isOnline ? 'Online' : 'Offline'}
        />
      )}
    </div>
  );
}
