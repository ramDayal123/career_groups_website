
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from 'src/app/services/api-services';

type CertificateStatus = 'Verified' | 'Pending';

interface StudentCertificate {
  _id?: string;
  id: string;
  serialNo?: string;
  registrationNo?: string;
  studentName: string;
  fatherName?: string;
  email?: string;
  course: string;
  issueDate: string;
  status: CertificateStatus;
  image: string;
  photo?: string;
}

@Component({
  selector: 'app-certificate',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './certificate.component.html',
  styleUrls: ['./certificate.component.css']
})
export class CertificateComponent implements OnInit {

  certificates: StudentCertificate[] = [];

  searchText = '';
  selectedCourse = '';
  selectedStatus = '';

  currentPage = 1;
  pageSize = 5;

  loading = false;
  errorMessage = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.getCertificates();
  }

  // GET REAL CERTIFICATE DATA
  getCertificates(): void {
    this.loading = true;
    this.errorMessage = '';

    this.api.get('/certificate/getDatacertificate').subscribe({
      next: (response: any) => {
        console.log('Certificate API Response:', response);

        // Support common API response formats
        let data: any[] = [];

        if (Array.isArray(response)) {
          data = response;
        } else if (Array.isArray(response?.data)) {
          data = response.data;
        } else if (Array.isArray(response?.certificates)) {
          data = response.certificates;
        } else if (Array.isArray(response?.data?.certificates)) {
          data = response.data.certificates;
        } else if (Array.isArray(response?.result)) {
          data = response.result;
        }

        // Map MongoDB fields to HTML fields
        this.certificates = data.map((item: any) => ({
          _id: item._id ?? '',
          id: String(
            item.serialNo ??
            item.registrationNo ??
            item._id ??
            ''
          ),
          serialNo: item.serialNo ?? '',
          registrationNo: item.registrationNo ?? '',
          studentName: item.studentName ?? '',
          fatherName: item.fatherName ?? '',
          email: item.email ?? '',
          course: item.course ?? '',
          issueDate: item.issueDate ?? '',
          image: item.photo ?? item.image ?? '',
          photo: item.photo ?? '',

          // Uses API status if backend provides it
          status:
            String(item.status ?? '').toLowerCase() === 'verified'
              ? 'Verified'
              : 'Pending'
        }));

        this.currentPage = 1;
        this.loading = false;
      },

      error: (error: any) => {
        console.error('Certificate GET API Error:', error);
        this.errorMessage = 'Unable to load certificate records.';
        this.certificates = [];
        this.loading = false;
      }
    });
  }

  // REFRESH API DATA
  refreshCertificates(): void {
    this.getCertificates();
  }

  // STATISTICS
  get totalCount(): number {
    return this.certificates.length;
  }

  get verifiedCount(): number {
    return this.certificates.filter(
      certificate => certificate.status === 'Verified'
    ).length;
  }

  // SEARCH AND FILTER
  get filteredCertificates(): StudentCertificate[] {
    const search = this.searchText.trim().toLowerCase();

    return this.certificates.filter(certificate => {

      const matchesSearch =
        !search ||
        (certificate.studentName || '').toLowerCase().includes(search) ||
        (certificate.email || '').toLowerCase().includes(search) ||
        (certificate.id || '').toLowerCase().includes(search) ||
        (certificate.serialNo || '').toLowerCase().includes(search) ||
        (certificate.registrationNo || '').toLowerCase().includes(search);

      const matchesCourse =
        !this.selectedCourse ||
        certificate.course.toLowerCase() ===
        this.selectedCourse.toLowerCase();

      const matchesStatus =
        !this.selectedStatus ||
        certificate.status === this.selectedStatus;

      return matchesSearch && matchesCourse && matchesStatus;
    });
  }

  // PAGINATION
  get totalPages(): number {
    return Math.max(
      1,
      Math.ceil(this.filteredCertificates.length / this.pageSize)
    );
  }

  get paginatedCertificates(): StudentCertificate[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredCertificates.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get pageNumbers(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  get startRecord(): number {
    return this.filteredCertificates.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredCertificates.length
    );
  }

  onFilterChange(): void {
    this.currentPage = 1;
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  resetFilters(): void {
    this.searchText = '';
    this.selectedCourse = '';
    this.selectedStatus = '';
    this.currentPage = 1;
  }

  // VERIFY CERTIFICATE
  // This changes only the current browser page state.
  verifyCertificate(certificate: StudentCertificate): void {
    if (certificate.status === 'Verified') {
      return;
    }

    certificate.status = 'Verified';
  }

  // DOWNLOAD CERTIFICATE AS HTML
  downloadCertificate(certificate: StudentCertificate): void {

    const escapeHtml = (value: string): string =>
      String(value ?? '').replace(/[&<>"']/g, character => {
        const entities: Record<string, string> = {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        };

        return entities[character];
      });

    const studentName = escapeHtml(certificate.studentName);
    const certificateId = escapeHtml(certificate.id);
    const course = escapeHtml(certificate.course);
    const status = escapeHtml(certificate.status);

    const issueDate = certificate.issueDate
      ? new Date(certificate.issueDate).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        })
      : '';

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Certificate - ${studentName}</title>
  <style>
    body {
      font-family: Georgia, serif;
      background: #f4f6f9;
      padding: 30px;
      color: #172554;
    }

    .certificate {
      max-width: 850px;
      margin: 30px auto;
      padding: 55px 35px;
      border: 10px double #b89135;
      background: white;
      text-align: center;
    }

    h1 { color: #9a7628; font-size: 32px; }
    h2 { font-size: 28px; margin: 25px 0; }
    .details { margin-top: 35px; line-height: 2; }

    @media print {
      body { background: white; padding: 0; }
      .certificate { margin: 0 auto; }
    }
  </style>
</head>
<body>
  <div class="certificate">
    <h1>Career Groups of Computer Education</h1>
    <h3>CERTIFICATE RECORD</h3>
    <p>This certificate record belongs to</p>
    <h2>${studentName}</h2>
    <p>Course</p>
    <h2>${course}</h2>

    <div class="details">
      <p><strong>Certificate ID:</strong> ${certificateId}</p>
      <p><strong>Issue Date:</strong> ${issueDate}</p>
      <p><strong>Status:</strong> ${status}</p>
    </div>

    <p>Career Groups Of Computer Education</p>
  </div>

  <script>
    window.onload = () => window.print();
  </script>
</body>
</html>`;

    const blob = new Blob([html], {
      type: 'text/html;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `Certificate-${certificateId}.html`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  // IMAGE FALLBACK
  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;

    image.onerror = null;
    image.src = 'assets/image/default-user.png';
  }



  
}
