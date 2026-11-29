import { ApplicationConfig, importProvidersFrom, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import en from '../../public/i18n/en.json';
import ar from '../../public/i18n/ar.json';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes, withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' })),
    provideClientHydration(withEventReplay()),
    importProvidersFrom(TranslateModule.forRoot()),
    provideAppInitializer(() => {
      const translation = inject(TranslateService);
      translation.setTranslation('en', en);
      translation.setTranslation('ar', ar);
      translation.setDefaultLang('en');
      return firstValueFrom(translation.use('en'));
    }),
  ],
};
