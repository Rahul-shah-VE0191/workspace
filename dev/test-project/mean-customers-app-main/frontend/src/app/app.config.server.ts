import { mergeApplicationConfig, ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { appConfig } from './app.config';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
     importProvidersFrom(NgxExtendedPdfViewerModule),
  ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
