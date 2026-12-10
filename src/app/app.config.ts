import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

// Données de langue française : le pipe `date` affiche « mar. 15 déc. ».
registerLocaleData(localeFr);

/**
 * CONFIGURATION GLOBALE (remplace l'ancien AppModule).
 * - provideRouter : active le routage ; on remonte en haut de page à chaque navigation.
 * - provideHttpClient : permet d'injecter HttpClient dans les services.
 * - LOCALE_ID 'fr' : formats de date et de nombre en français.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    provideHttpClient(),
    { provide: LOCALE_ID, useValue: 'fr' }
  ]
};
