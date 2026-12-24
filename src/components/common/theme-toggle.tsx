import { Moon, Sun } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { applyTheme, getCurrentTheme } from '@/lib/theme';

interface ThemeToggleProps {
  /** Accessible name while the light theme is active. */
  toDarkLabel: string;
  /** Accessible name while the dark theme is active. */
  toLightLabel: string;
}

/**
 * Light/Dark switch. The icon and label follow the `.dark` class on <html>
 * through CSS, so the server markup is already correct before hydration and
 * never mismatches the theme the bootstrap script picked.
 */
export function ThemeToggle({ toDarkLabel, toLightLabel }: ThemeToggleProps) {
  function handleClick() {
    applyTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark');
  }

  return (
    <Button variant="ghost" size="icon-touch" data-theme-toggle onClick={handleClick}>
      <Moon aria-hidden="true" className="dark:hidden" />
      <Sun aria-hidden="true" className="hidden dark:block" />
      <span className="sr-only dark:hidden">{toDarkLabel}</span>
      <span className="hidden dark:sr-only dark:block">{toLightLabel}</span>
    </Button>
  );
}
