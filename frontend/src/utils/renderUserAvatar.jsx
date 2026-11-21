// frontend/src/utils/renderUserAvatar.jsx
import { AVATAR_PRESETS, isSafeAvatarUrl } from '../constants/homeData.js';

export function renderUserAvatar(
  avatarVal,
  nameVal,
  sizeClass = 'w-7 h-7',
  iconClass = 'w-3.5 h-3.5'
) {
  if (isSafeAvatarUrl(avatarVal)) {
    return (
      <img
        src={avatarVal}
        alt={nameVal || 'User'}
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-full object-cover border border-white/20 shrink-0`}
      />
    );
  }
  const preset = AVATAR_PRESETS.find((p) => p.id === avatarVal) || AVATAR_PRESETS[0];
  const IconComp = preset.icon;
  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-tr ${preset.gradient} flex items-center justify-center border border-white/25 shadow-sm shrink-0`}
    >
      <IconComp className={`${iconClass} text-white`} />
    </div>
  );
}