import { forwardRef } from 'react';
import { Menu, X } from 'lucide-react';
import { PixelIcon } from '../motion/PixelIcon';

interface NavbarProps {
  label: string;
  open: boolean;
  onToggle: () => void;
}

/** Tombol menu yang selalu diam di pojok. Isinya dibawakan oleh robot. */
const Navbar = forwardRef<HTMLButtonElement, NavbarProps>(({ label, open, onToggle }, ref) => (
  <nav aria-label="Main" className="fixed top-3 right-3 md:top-5 md:right-5 z-50">
    <button
      ref={ref}
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={`${open ? 'Close' : 'Open'} menu. You are at ${label}`}
      className="pixel-frame flex items-center gap-3 h-11 px-3 text-sm font-semibold text-pixel-ink cursor-pointer transition-colors hover:bg-tint-blue focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-pixel-blue"
    >
      <PixelIcon name="bit" size={2} />
      {label}
      {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
    </button>
  </nav>
));
Navbar.displayName = 'Navbar';

export default Navbar;
