import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, ApplicationRef, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly isDarkMode = signal(false);

  constructor() {
    const app = inject(ApplicationRef);
    afterNextRender(() => {
      void app.whenStable().then(() => this.loadTheme());
    });
  }

  toggleTheme(): void {
    if (!this.browser) return;
    const isDark = !this.isDarkMode();
    this.applyTheme(isDark);

    try {
      this.document.defaultView?.localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch {
      // The theme remains active for this visit.
    }
  }

  private applyTheme(isDark: boolean): void {
    this.isDarkMode.set(isDark);
    this.document.documentElement.classList.toggle('dark', isDark);
  }

  private loadTheme(): void {
    const view = this.document.defaultView;
    const prefersDark = view?.matchMedia('(prefers-color-scheme: dark)').matches ?? false;
    let saved: string | null | undefined;
    try {
      saved = view?.localStorage.getItem('theme');
    } catch {
      // Use the system theme when storage is unavailable.
    }
    this.applyTheme(saved === 'dark' || (!saved && prefersDark));
  }
}
