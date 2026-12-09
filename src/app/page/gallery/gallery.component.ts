
import { Component, HostListener, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from 'src/app/services/api-services';

interface GalleryImage {
  id: string;
  title: string;
  category: 'Events' | 'Students' | 'Classroom' | 'Certificates';
  image: string;
}

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.css']
})
export class GalleryComponent implements OnInit, OnDestroy {

  categories: string[] = [
    'All',
    'Events',
    'Students',
    'Classroom',
    'Certificates'
  ];

  selectedCategory = 'All';

  selectedImage: GalleryImage | null = null;

  // Gallery data from API
  galleryImages: GalleryImage[] = [];

  loading = false;
  errorMessage = '';

  // API BASE URL
  private apiUrl = 'http://localhost:50001/api/gallery';

  constructor(private api: ApiService) {}

  // ======================================
  // COMPONENT INITIALIZATION
  // ======================================

  ngOnInit(): void {
    this.getGallery();
  }

  // ======================================
  // GET GALLERY API
  // GET /api/gallery/getGallery
  // ======================================

  getGallery(): void {

    this.loading = true;
    this.errorMessage = '';

      this.api.get('/gallery/getGallery').subscribe({

        next: (response: any) => {

          if (response.success && Array.isArray(response.data)) {

            this.galleryImages = response.data.map((item: any) => ({
              id: item._id,
              title: item.title,
              category: item.category,
              image: item.image
            }));

          } else {

            this.galleryImages = [];

          }

          this.loading = false;

        },

        error: (error: any) => {

          console.error('Gallery API Error:', error);

          this.loading = false;
          this.galleryImages = [];

          this.errorMessage =
            error.error?.message || 'Unable to load gallery images.';

        }

      });
  }

  // ======================================
  // FILTER GALLERY
  // ======================================

  get filteredImages(): GalleryImage[] {

    if (this.selectedCategory === 'All') {
      return this.galleryImages;
    }

    return this.galleryImages.filter(
      image => image.category === this.selectedCategory
    );

  }

  filterGallery(category: string): void {

    this.selectedCategory = category;
    this.closeImage();

  }

  // ======================================
  // OPEN IMAGE
  // ======================================

  openImage(image: GalleryImage): void {

    this.selectedImage = image;
    document.body.style.overflow = 'hidden';

  }

  // ======================================
  // CLOSE IMAGE
  // ======================================

  closeImage(): void {

    this.selectedImage = null;
    document.body.style.overflow = '';

  }

  // ======================================
  // NEXT IMAGE
  // ======================================

  nextImage(): void {

    if (!this.selectedImage) return;

    const images = this.filteredImages;

    if (!images.length) return;

    const index = images.findIndex(
      image => image.id === this.selectedImage?.id
    );

    this.selectedImage = images[(index + 1) % images.length];

  }

  // ======================================
  // PREVIOUS IMAGE
  // ======================================

  previousImage(): void {

    if (!this.selectedImage) return;

    const images = this.filteredImages;

    if (!images.length) return;

    const index = images.findIndex(
      image => image.id === this.selectedImage?.id
    );

    this.selectedImage =
      images[(index - 1 + images.length) % images.length];

  }

  // ======================================
  // KEYBOARD EVENTS
  // ======================================

  @HostListener('document:keydown.escape')
  onEscape(): void {

    this.closeImage();

  }

  @HostListener('document:keydown.arrowright')
  onArrowRight(): void {

    if (this.selectedImage) {
      this.nextImage();
    }

  }

  @HostListener('document:keydown.arrowleft')
  onArrowLeft(): void {

    if (this.selectedImage) {
      this.previousImage();
    }

  }

  // ======================================
  // DESTROY
  // ======================================

  ngOnDestroy(): void {

    document.body.style.overflow = '';

  }

}
