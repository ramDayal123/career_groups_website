import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

type CertificateStatus = 'Verified' | 'Pending';

interface StudentCertificate {
  id: string;
  studentName: string;
  email: string;
  course: string;
  issueDate: string;
  status: CertificateStatus;
  image: string;
}
@Component({
  selector: 'app-certificate',
  standalone: true,
  imports: [CommonModule, FormsModule], 
  templateUrl: './certificate.component.html',
  styleUrls: ['./certificate.component.css']
})
export class CertificateComponent {

 searchText = '';
  selectedCourse = '';
  selectedStatus = '';

  currentPage = 1;
  pageSize = 5;

  certificates: StudentCertificate[] = [
    {
      id: 'CGCE-2026-001',
      studentName: 'Rahul Sharma',
      email: 'rahul@example.com',
      course: 'ADCA',
      issueDate: '2026-01-15',
      status: 'Verified',
      image: 'https://i.pravatar.cc/100?img=12'
    },
    {
      id: 'CGCE-2026-002',
      studentName: 'Priya Kumari',
      email: 'priya@example.com',
      course: 'DCA',
      issueDate: '2026-02-10',
      status: 'Verified',
      image: 'https://i.pravatar.cc/100?img=47'
    },
    {
      id: 'CGCE-2026-003',
      studentName: 'Amit Kumar',
      email: 'amit@example.com',
      course: 'Tally',
      issueDate: '2026-03-05',
      status: 'Pending',
      image: 'https://i.pravatar.cc/100?img=13'
    },
    {
      id: 'CGCE-2026-004',
      studentName: 'Neha Singh',
      email: 'neha@example.com',
      course: 'ADCA',
      issueDate: '2026-03-12',
      status: 'Verified',
      image: 'https://i.pravatar.cc/100?img=44'
    },
    {
      id: 'CGCE-2026-005',
      studentName: 'Vikas Yadav',
      email: 'vikas@example.com',
      course: 'DCA',
      issueDate: '2026-04-02',
      status: 'Pending',
      image: 'https://i.pravatar.cc/100?img=14'
    },
    {
      id: 'CGCE-2026-006',
      studentName: 'Anjali Verma',
      email: 'anjali@example.com',
      course: 'Tally',
      issueDate: '2026-04-14',
      status: 'Verified',
      image: 'https://i.pravatar.cc/100?img=45'
    },
    {
      id: 'CGCE-2026-007',
      studentName: 'Rohit Gupta',
      email: 'rohit@example.com',
      course: 'ADCA',
      issueDate: '2026-05-08',
      status: 'Pending',
      image: 'https://i.pravatar.cc/100?img=15'
    },
    {
      id: 'CGCE-2026-008',
      studentName: 'Pooja Patel',
      email: 'pooja@example.com',
      course: 'DCA',
      issueDate: '2026-05-20',
      status: 'Verified',
      image: 'https://i.pravatar.cc/100?img=46'
    },
    {
      id: 'CGCE-2026-009',
      studentName: 'Sandeep Raj',
      email: 'sandeep@example.com',
      course: 'Tally',
      issueDate: '2026-06-03',
      status: 'Pending',
      image: 'https://i.pravatar.cc/100?img=16'
    },
    {
      id: 'CGCE-2026-010',
      studentName: 'Simran Kaur',
      email: 'simran@example.com',
      course: 'ADCA',
      issueDate: '2026-06-18',
      status: 'Verified',
      image: 'https://i.pravatar.cc/100?img=48'
    },
    {
      id: 'CGCE-2026-011',
      studentName: 'Deepak Mishra',
      email: 'deepak@example.com',
      course: 'DCA',
      issueDate: '2026-07-04',
      status: 'Pending',
      image: 'https://i.pravatar.cc/100?img=17'
    },
    {
      id: 'CGCE-2026-012',
      studentName: 'Kavita Das',
      email: 'kavita@example.com',
      course: 'Tally',
      issueDate: '2026-07-21',
      status: 'Verified',
      image: 'https://i.pravatar.cc/100?img=49'
    }
  ];

  // Statistics
  get totalCount(): number {
    return this.certificates.length;
  }

  get verifiedCount(): number {
    return this.certificates.filter(
      certificate => certificate.status === 'Verified'
    ).length;
  }

  // Search and filter
  get filteredCertificates(): StudentCertificate[] {
    const search = this.searchText.trim().toLowerCase();

    return this.certificates.filter(certificate => {
      const matchesSearch =
        !search ||
        certificate.studentName.toLowerCase().includes(search) ||
        certificate.id.toLowerCase().includes(search);

      const matchesCourse =
        !this.selectedCourse ||
        certificate.course === this.selectedCourse;

      const matchesStatus =
        !this.selectedStatus ||
        certificate.status === this.selectedStatus;

      return matchesSearch && matchesCourse && matchesStatus;
    });
  }

  // Pagination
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
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
  }

  resetFilters(): void {
    this.searchText = '';
    this.selectedCourse = '';
    this.selectedStatus = '';
    this.currentPage = 1;
  }

  // Demo verification action
  verifyCertificate(certificate: StudentCertificate): void {
    if (certificate.status === 'Verified') {
      return;
    }

    certificate.status = 'Verified';
  }

  // Download a sample certificate as an HTML file
  downloadCertificate(certificate: StudentCertificate): void {
    const escapeHtml = (value: string): string =>
      value.replace(/[&<>"']/g, character => {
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
    const issueDate = new Date(
      certificate.issueDate + 'T00:00:00'
    ).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    const status = escapeHtml(certificate.status);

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
    h1 { color: #9a7628; font-size: 36px; }
    h2 { font-size: 30px; margin: 25px 0; }
    .details { margin-top: 35px; line-height: 2; }
    .note { font: 13px Arial, sans-serif; color: #555; }
    @media print {
      body { background: white; padding: 0; }
      .certificate { margin: 0 auto; }
    }
  </style>
</head>
<body>
  <div class="certificate">
    <h1>Career Groups of Computer Education</h1>
    <h3>CERTIFICATE OF COMPLETION</h3>
    <p>This sample certificate is presented to</p>
    <h2>${studentName}</h2>
    <p>for completing the course</p>
    <h2>${course}</h2>
    <div class="details">
      <p><strong>Certificate ID:</strong> ${certificateId}</p>
      <p><strong>Issue Date:</strong> ${issueDate}</p>
      <p><strong>Record Status:</strong> ${status}</p>
    </div>
    <p class="note">
      DEMO DOCUMENT — Not an official certificate or proof of verification.
    </p>
  </div>
  <script>window.onload = () => window.print();</script>
</body>
</html>`;

    const blob = new Blob([html], {
      type: 'text/html;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${certificate.id}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  // Fallback if a student image fails to load
  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;

    image.onerror = null;
    image.src =
      'data:image/svg+xml;charset=UTF-8,' +
      encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
          <rect width="100" height="100" fill="#e2e8f0"/>
          <circle cx="50" cy="36" r="18" fill="#94a3b8"/>
          <path d="M15 95 Q15 60 50 60 Q85 60 85 95" fill="#94a3b8"/>
        </svg>
      `);
  }
}
