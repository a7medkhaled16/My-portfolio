import { afterNextRender, ChangeDetectionStrategy, Component, inject, OnDestroy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { NavigationService } from '../../services/navigation-service';
import { AboutComponent } from '../about-component/about-component';
import { Contact } from '../contact/contact';
import { EducationComponent } from '../education-component/education-component';
import { ProjectComponent } from '../project-component/project-component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-home-page',
  imports: [AboutComponent, EducationComponent, ProjectComponent, Contact, TranslateModule],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage implements OnDestroy {
  private readonly navigation = inject(NavigationService);
  private readonly visibilityChanged = () => document.documentElement.classList.toggle('page-hidden', document.hidden);
  private heroObserver?: IntersectionObserver;
  private sectionObserver?: IntersectionObserver;
  private revealObserver?: IntersectionObserver;

  constructor() {
    afterNextRender(() => this.observePage());
  }

  private observePage(): void {
    const sections = document.querySelectorAll<HTMLElement>('main section[id]');
    const visible = new Set<HTMLElement>();
    this.sectionObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const section = entry.target as HTMLElement;
        if (entry.isIntersecting) visible.add(section);
        else visible.delete(section);
      }

      let current: HTMLElement | undefined;
      let closest = Infinity;
      for (const section of visible) {
        const distance = Math.abs(section.getBoundingClientRect().top - 100);
        if (distance < closest) {
          current = section;
          closest = distance;
        }
      }
      if (current) this.navigation.activeSection.set(current.id);
    }, { rootMargin: '-15% 0px -50% 0px' });
    sections.forEach(section => this.sectionObserver?.observe(section));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    document.addEventListener('visibilitychange', this.visibilityChanged);
    this.visibilityChanged();
    this.heroObserver = new IntersectionObserver(([entry]) => {
      entry.target.classList.toggle('hero-motion-paused', !entry.isIntersecting);
    });
    const hero = document.getElementById('home');
    if (hero) this.heroObserver.observe(hero);

    this.revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          this.revealObserver?.unobserve(entry.target);
        } else if (entry.rootBounds && entry.boundingClientRect.top >= entry.rootBounds.bottom) {
          entry.target.classList.add('reveal-pending');
        }
      }
    }, { threshold: .08 });
    sections.forEach(section => {
      if (section.classList.contains('reveal')) this.revealObserver?.observe(section);
    });
  }

  ngOnDestroy(): void {
    this.sectionObserver?.disconnect();
    this.revealObserver?.disconnect();
    this.heroObserver?.disconnect();
    if (this.heroObserver) {
      document.removeEventListener('visibilitychange', this.visibilityChanged);
      document.documentElement.classList.remove('page-hidden');
    }
  }
}
