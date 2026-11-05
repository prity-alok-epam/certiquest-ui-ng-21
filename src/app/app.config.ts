
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { RatingModule } from 'ngx-bootstrap/rating';
import { ModalModule } from 'ngx-bootstrap/modal';
import { PopoverModule } from 'ngx-bootstrap/popover';
import { CarouselModule } from 'ngx-bootstrap/carousel';

import {
  ApplicationConfig,
  importProvidersFrom,
  provideZoneChangeDetection
} from '@angular/core';

import {
  provideHttpClient,
  withInterceptorsFromDi,
  withFetch,
  HTTP_INTERCEPTORS
} from '@angular/common/http';
import { JwtInterceptor } from './interceptors/jwt-interceptor';

import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ToastrModule } from 'ngx-toastr';
import { NgxSpinnerModule } from 'ngx-spinner';

import { HttpRequestInterceptor } from './services/http-request-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [

    // Third-party Angular modules
    importProvidersFrom(
      CarouselModule,
      AccordionModule,
      RatingModule,
      ModalModule,
      PopoverModule,

      BrowserAnimationsModule,

      ToastrModule.forRoot({
        timeOut: 3000,
        positionClass: 'toast-top-right',
        preventDuplicates: true
      }),

      NgxSpinnerModule.forRoot({
        type: 'ball-scale-multiple'
      })
    ),

    // Angular change detection
    provideZoneChangeDetection({
      eventCoalescing: true
    }),

    // Application routing
    provideRouter(routes),

    // HTTP configuration
    provideHttpClient(
      withFetch(),
      withInterceptorsFromDi()
    ),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpRequestInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true
    }

  ]
};
