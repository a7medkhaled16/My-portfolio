import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, ApplicationRef, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({ providedIn: 'root' })
export class Translate {
  private readonly translation = inject(TranslateService);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly currentLanguage = signal('en');
  readonly language = this.currentLanguage.asReadonly();

  constructor() {
    const app = inject(ApplicationRef);
    afterNextRender(() => {
      void app.whenStable().then(() => {
        try {
          const saved = this.document.defaultView?.localStorage.getItem('lang');
          if (saved === 'ar') this.changeLang(saved);
        } catch {
          // Keep the default language when storage is unavailable.
        }
      });
    });
  }

  changeLang(lang: string): void {
    if (!this.browser || (lang !== 'en' && lang !== 'ar')) return;
    this.translation.use(lang);
    this.currentLanguage.set(lang);
    this.document.documentElement.lang = lang;
    this.document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    try {
      this.document.defaultView?.localStorage.setItem('lang', lang);
    } catch {
      // The language remains active for this visit.
    }
  }
}
