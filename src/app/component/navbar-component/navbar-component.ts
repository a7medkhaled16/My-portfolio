import { afterNextRender, Component, OnDestroy, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ToggelComponent } from '../toggel-component/toggel-component';
import { Translate } from '../../services/translate-service';
import { TranslateModule } from '@ngx-translate/core';
import { NavigationService } from '../../services/navigation-service';
@Component({ changeDetection: ChangeDetectionStrategy.OnPush, selector: 'app-navbar-component', imports: [RouterLink, ToggelComponent, TranslateModule], templateUrl: './navbar-component.html', styleUrl: './navbar-component.css' })
export class NavbarComponent implements OnDestroy {
  private readonly translation = inject(Translate);
  private readonly viewportScroller = inject(ViewportScroller);
  readonly navigation = inject(NavigationService);
  readonly sections = ['home', 'about', 'experience', 'projects', 'contact'];
  readonly menuOpen = signal(false);
  readonly lang = this.translation.language;
  private observer?: ResizeObserver;
  constructor() {
    afterNextRender(() => this.observeNav());
  }
  private observeNav() {
    const bar = document.querySelector<HTMLElement>('.nav-bar');
    if (bar) {
      this.viewportScroller.setOffset(() => [0, bar.offsetHeight + 24]);
      this.observer = new ResizeObserver(() => document.documentElement.style.setProperty('--nav-height', bar.offsetHeight + 'px'));
      this.observer.observe(bar);
    }
  }
  selectlang(lang: string) { this.translation.changeLang(lang); }
  ngOnDestroy() { this.observer?.disconnect(); }
}
