const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const make = (children, fill) =>
  function Icon({ size, ...rest }) {
    const props = { ...base, ...(size ? { width: size, height: size } : {}), ...(fill ? { fill: 'currentColor', stroke: 'none' } : {}), ...rest };
    return <svg {...props}>{children}</svg>;
  };

export const PlayIcon = make(<path d="M8 5.5v13l11-6.5z" />, true);
export const PauseIcon = make(<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />, true);
export const StopIcon = make(<rect x="6" y="6" width="12" height="12" rx="2" />, true);
export const Back30Icon = make(
  <>
    <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" />
    <path d="M3 4v4.5h4.5" />
    <text x="12" y="15.5" fontSize="7.5" fontWeight="700" textAnchor="middle" fill="currentColor" stroke="none">30</text>
  </>,
);
export const Fwd30Icon = make(
  <>
    <path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1" />
    <path d="M21 4v4.5h-4.5" />
    <text x="12" y="15.5" fontSize="7.5" fontWeight="700" textAnchor="middle" fill="currentColor" stroke="none">30</text>
  </>,
);
export const PhoneIcon = make(
  <>
    <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
    <path d="M11 18.5h2" />
  </>,
);
export const TvIcon = make(
  <>
    <rect x="2.5" y="4.5" width="19" height="13" rx="2" />
    <path d="M8 21h8M12 17.5V21" />
  </>,
);
export const FolderIcon = make(<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />);
export const SearchIcon = make(
  <>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4.5 4.5" />
  </>,
);
export const RefreshIcon = make(
  <>
    <path d="M20 11a8 8 0 0 0-14.3-4.5L4 8.5" />
    <path d="M4 4v4.5h4.5" />
    <path d="M4 13a8 8 0 0 0 14.3 4.5L20 15.5" />
    <path d="M20 20v-4.5h-4.5" />
  </>,
);
export const UpIcon = make(<path d="M12 19V6M6 11.5l6-6 6 6" />);
export const HomeIcon = make(<path d="M4 11l8-7 8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />);
export const CloseIcon = make(<path d="M6 6l12 12M18 6L6 18" />);
export const CheckIcon = make(<path d="M5 12.5l4.5 4.5L19 7.5" />);
export const FilmIcon = make(
  <>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
  </>,
);
export const ChevronIcon = make(<path d="M6 9l6 6 6-6" />);
export const WifiIcon = make(
  <>
    <path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.7 16a5 5 0 0 1 6.6 0" />
    <circle cx="12" cy="19.2" r="0.8" fill="currentColor" />
  </>,
);
export const EditIcon = make(<path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16z" />);
