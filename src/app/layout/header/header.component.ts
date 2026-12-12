import { Component, ElementRef, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule,RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
menuOpen = false;

  private routerSubscription?: Subscription;

  constructor(
    private router: Router,
    private elementRef: ElementRef<HTMLElement>
  ) {}

  ngOnInit(): void {

    // Close menu after Angular route navigation
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {
        this.closeMenu();
      });

  }

  // Open and close mobile menu
  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;

    if (this.menuOpen) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
    }
  }

  // Close mobile menu
  closeMenu(): void {
    this.menuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target;
    if (target instanceof Node && !this.elementRef.nativeElement.contains(target)) {
      this.closeMenu();
    }
  }

  // Close menu when Escape key is pressed
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeMenu();
  }

  // Close menu when screen changes to desktop
  @HostListener('window:resize')
  onResize(): void {

    if (window.innerWidth >= 992) {
      this.closeMenu();
    }

  }

  ngOnDestroy(): void {

    this.routerSubscription?.unsubscribe();

  }

}