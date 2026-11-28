import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
interface Feature {
  icon: string;
  title: string;
  description: string;
}

interface Course {
  title: string;
  slug: string;
  category: string;
  duration: string;
  rating: number;
  fee: string;
  description: string;
  image: string;
}

interface Testimonial {
  name: string;
  course: string;
  rating: number;
  message: string;
}

interface BlogPost {
  title: string;
  slug: string;
  category: string;
  description: string;
  image: string;
}



@Component({
  selector: 'app-index',
  standalone: true,
  imports: [CommonModule,RouterLink],
  templateUrl: './index.component.html',
  styleUrls: ['./index.component.css']
})
export class IndexComponent {

  @ViewChild('coursesTrack')
  coursesTrack!: ElementRef<HTMLDivElement>;

  menuOpen = false;
  testimonialIndex = 0;
  showBackToTop = false;
  currentYear = new Date().getFullYear();

  private revealObserver?: IntersectionObserver;
  private scrollListener?: () => void;

  // FEATURES
  features: Feature[] = [
    {
      icon: '💻',
      title: 'Practical Computer Skills',
      description:
        'Develop useful computer skills through structured learning and regular practice.'
    },
    {
      icon: '📚',
      title: 'Career-Oriented Courses',
      description:
        'Explore computer fundamentals, office applications, programming and web development.'
    },
    {
      icon: '🎓',
      title: 'Learning Support',
      description:
        'Build confidence through a step-by-step learning journey focused on your goals.'
    }
  ];

  // COURSES
  courses: Course[] = [
    {
      title: 'Basic Computer Course',
      slug: 'basic-computer-course',
      category: 'Computer Basics',
      duration: '3 Months',
      rating: 4.8,
      fee: 'Contact for fee',
      description:
        'Learn computer fundamentals, typing, file management and everyday computer operations.',
      image:
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'CCC Computer Course',
      slug: 'ccc-computer-course',
      category: 'Digital Literacy',
      duration: '3 Months',
      rating: 4.7,
      fee: 'Contact for fee',
      description:
        'Study computer basics, internet usage, office applications and digital services.',
      image:
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'ADCA',
      slug: 'adca',
      category: 'Computer Applications',
      duration: '12 Months',
      rating: 4.9,
      fee: 'Contact for fee',
      description:
        'Explore computer applications, office tools, databases and other practical skills.',
      image:
        'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'DCA',
      slug: 'dca',
      category: 'Computer Applications',
      duration: '6 Months',
      rating: 4.6,
      fee: 'Contact for fee',
      description:
        'Build a foundation in computer applications, documents, spreadsheets and presentations.',
      image:
        'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'Tally with Accounting',
      slug: 'tally-accounting',
      category: 'Accounting',
      duration: '3 Months',
      rating: 4.8,
      fee: 'Contact for fee',
      description:
        'Learn accounting fundamentals, bookkeeping and accounting software workflows.',
      image:
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'Web Development',
      slug: 'web-development',
      category: 'Programming',
      duration: '6 Months',
      rating: 4.9,
      fee: 'Contact for fee',
      description:
        'Learn HTML, CSS, JavaScript and the foundations of building responsive websites.',
      image:
        'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'Graphic Designing',
      slug: 'graphic-designing',
      category: 'Design',
      duration: '4 Months',
      rating: 4.7,
      fee: 'Contact for fee',
      description:
        'Explore visual design principles, layouts, typography and creative design tools.',
      image:
        'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'Python Programming',
      slug: 'python-programming',
      category: 'Programming',
      duration: '4 Months',
      rating: 4.8,
      fee: 'Contact for fee',
      description:
        'Start learning Python syntax, programming fundamentals and simple applications.',
      image:
        'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=700&q=80'
    }
  ];

  // TESTIMONIALS
  // Replace sample testimonials with genuine student feedback.
  testimonials: Testimonial[] = [
    {
      name: 'Student One',
      course: 'Basic Computer Course',
      rating: 5,
      message:
        'The course structure helped me understand computer basics step by step.'
    },
    {
      name: 'Student Two',
      course: 'Computer Applications',
      rating: 5,
      message:
        'Learning computer applications helped me improve my everyday computer skills.'
    },
    {
      name: 'Student Three',
      course: 'Web Development',
      rating: 4,
      message:
        'I learned the foundations of website development and enjoyed practising new skills.'
    }
  ];

  // BLOG POSTS
  blogPosts: BlogPost[] = [
    {
      title: 'Why Computer Education Matters',
      slug: 'importance-of-computer-education',
      category: 'Education',
      description:
        'Discover how computer literacy can support learning, productivity and career development.',
      image:
        'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'Getting Started with Web Development',
      slug: 'getting-started-web-development',
      category: 'Technology',
      description:
        'Understand the roles of HTML, CSS and JavaScript when creating your first website.',
      image:
        'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=700&q=80'
    },
    {
      title: 'Improve Your Digital Skills',
      slug: 'improve-digital-skills',
      category: 'Career Tips',
      description:
        'Explore practical ways to improve your computer knowledge and digital confidence.',
      image:
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=700&q=80'
    }
  ];

  // CURRENT TESTIMONIAL
  get activeTestimonial(): Testimonial {
    return this.testimonials[this.testimonialIndex];
  }

  // NAVBAR
  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  // COURSE SLIDER
  scrollCourses(direction: number): void {
    const track = this.coursesTrack?.nativeElement;

    if (!track) {
      return;
    }

    const firstCard = track.querySelector<HTMLElement>('.course-card');

    const cardWidth = firstCard
      ? firstCard.getBoundingClientRect().width
      : 300;

    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap) || 24;

    track.scrollBy({
      left: direction * (cardWidth + gap),
      behavior: 'smooth'
    });
  }

  // TESTIMONIAL CONTROLS
  nextTestimonial(): void {
    if (this.testimonials.length === 0) {
      return;
    }

    this.testimonialIndex =
      (this.testimonialIndex + 1) % this.testimonials.length;
  }

  previousTestimonial(): void {
    if (this.testimonials.length === 0) {
      return;
    }

    this.testimonialIndex =
      (this.testimonialIndex - 1 + this.testimonials.length) %
      this.testimonials.length;
  }

  showTestimonial(index: number): void {
    if (index >= 0 && index < this.testimonials.length) {
      this.testimonialIndex = index;
    }
  }

  getStars(rating: number): number[] {
    const safeRating = Math.max(0, Math.min(5, Math.floor(rating)));
    return Array.from({ length: safeRating }, (_, index) => index + 1);
  }

  // REVEAL ANIMATIONS
  ngAfterViewInit(): void {
    this.setupRevealAnimations();
    this.setupScrollListener();
  }

  private setupRevealAnimations(): void {
    const elements = document.querySelectorAll<HTMLElement>('.reveal');

    if (typeof IntersectionObserver === 'undefined') {
      elements.forEach(element => {
        element.classList.add('is-visible');
      });
      return;
    }

    this.revealObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            this.revealObserver?.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1
      }
    );

    elements.forEach(element => {
      this.revealObserver?.observe(element);
    });
  }

  // BACK-TO-TOP BUTTON
  private setupScrollListener(): void {
    this.scrollListener = () => {
      this.showBackToTop = window.scrollY > 300;
    };

    window.addEventListener('scroll', this.scrollListener, {
      passive: true
    });

    this.scrollListener();
  }

  scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // CLEANUP
  ngOnDestroy(): void {
    this.revealObserver?.disconnect();

    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
    }
  }
}