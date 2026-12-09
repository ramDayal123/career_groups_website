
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
<title>Certificate and Mark Sheet</title>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 20px;
  background: #e8edf3;
  font-family: Georgia, 'Times New Roman', serif;
  color: #183153;
}

.page {
  width: 297mm;
  min-height: 210mm;
  margin: 0 auto 25px;
  padding: 10mm;
  background: #fffdf7;
  box-shadow: 0 5px 20px #0002;
  page-break-after: always;
}

.border {
  border: 5px double #b58b38;
  outline: 2px solid #183c69;
  outline-offset: -12px;
  padding: 18px 28px;
  min-height: 188mm;
  text-align: center;
}

.institute {
  font-size: 30px;
  font-weight: bold;
  color: #123d70;
  margin: 4px 0;
}

.tagline {
  font-size: 13px;
  color: #ad812d;
  letter-spacing: 3px;
  font-weight: bold;
}

.info {
  font: 12px Arial, sans-serif;
  margin: 7px 0;
}

.courses {
  background: #123d70;
  color: white;
  padding: 8px;
  font: bold 12px Arial, sans-serif;
  margin-top: 12px;
  letter-spacing: 1px;
}

.title {
  font-size: 28px;
  font-weight: bold;
  color: #a67b28;
  margin: 20px 0 5px;
}

.subtitle {
  font-size: 13px;
  letter-spacing: 2px;
  color: #123d70;
  font-weight: bold;
}

.cert-text {
  font-size: 19px;
  margin-top: 20px;
}

.student-name {
  font-size: 30px;
  color: #123d70;
  font-weight: bold;
  border-bottom: 2px solid #b58b38;
  display: inline-block;
  padding: 5px 35px;
  margin: 8px 0;
}

.course-name {
  font-size: 23px;
  font-weight: bold;
  color: #a67b28;
  margin: 12px 0;
}

.details {
  width: 85%;
  margin: 15px auto;
  border-collapse: collapse;
  font: 14px Arial, sans-serif;
  text-align: left;
}

.details td {
  padding: 7px 12px;
  border-bottom: 1px solid #ddd;
}

.details td:first-child {
  font-weight: bold;
  width: 32%;
}

.section-heading {
  font: bold 15px Arial, sans-serif;
  background: #e9dfc7;
  padding: 8px;
  margin-top: 12px;
}

.signatures {
  display: flex;
  justify-content: space-between;
  align-items: end;
  margin-top: 30px;
  font: 13px Arial, sans-serif;
}

.signature {
  width: 32%;
  text-align: center;
  border-top: 1px solid #333;
  padding-top: 7px;
  font-weight: bold;
}

.footer {
  margin-top: 15px;
  border-top: 1px solid #b58b38;
  padding-top: 8px;
  display: flex;
  justify-content: space-between;
  font: 12px Arial, sans-serif;
}

.marks-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 15px;
  font: 13px Arial, sans-serif;
}

.marks-table th {
  background: #123d70;
  color: white;
  padding: 10px;
}

.marks-table td {
  border: 1px solid #bbb;
  padding: 9px;
  text-align: center;
}

.grade-table {
  width: 65%;
  border-collapse: collapse;
  margin: 12px auto;
  font: 11px Arial, sans-serif;
}

.grade-table th {
  background: #e9dfc7;
}

.grade-table td,
.grade-table th {
  border: 1px solid #aaa;
  padding: 5px;
}

.result {
  font: bold 18px Arial, sans-serif;
  color: green;
  margin-top: 15px;
}

.print-btn {
  display: block;
  margin: 20px auto;
  padding: 12px 30px;
  background: #123d70;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
}

@media print {
  @page {
    size: A4 landscape;
    margin: 0;
  }

  body {
    padding: 0;
    background: white;
  }

  .page {
    margin: 0;
    box-shadow: none;
    width: 297mm;
    height: 210mm;
    min-height: 0;
    break-after: page;
  }

  .page:last-of-type {
    break-after: auto;
  }

  .print-btn {
    display: none;
  }

  * {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
}
</style>
</head>

<body>



<!-- CERTIFICATE -->
<div class="page">
<div class="border">

  <div class="institute">
    CAREER GROUPS OF COMPUTER EDUCATION
  </div>

  <div class="tagline">LEARN • BUILD • GROW</div>

  <div class="info">
    An ISO 9001:2015 Certified Institution<br>
    Reg.No.: 24/21 | UDYAM-UP-16-0001084
  </div>

  <div class="courses">
    DCA | ADCA | TALLY | DTP | CCC |
    WEB DESIGN | PROGRAMMING | OFFICE
  </div>

  <div class="title">
    CERTIFICATE OF COURSE COMPLETION
  </div>

  <div class="cert-text">
    This is to Certify that
  </div>

  <div class="student-name">
    Ram Dayal Bharti
  </div>

  <div class="cert-text">
    has successfully completed the course
  </div>

  <div class="course-name">
    Advanced Diploma in Computer Applications
  </div>

  <table class="details">
    <tr>
      <td>Student Registration No.</td>
      <td>: CGCE-2024</td>
      <td>Certificate No.</td>
      <td>: 123456</td>
    </tr>

    <tr>
      <td>Course Duration</td>
      <td>: 6 MONTH</td>
      <td>Grade / Result</td>
      <td>: A+ / 100.00%</td>
    </tr>

    <tr>
      <td>Issue Date</td>
      <td>: 04 December 2026</td>
      <td>Session</td>
      <td>: 2026 - 2027</td>
    </tr>
  </table>

  <div class="section-heading">
    COURSE MODULES COVERED
  </div>

  <p>Tally</p>

  <p>
    We wish you a bright future and success in your career.
  </p>

  <div class="signatures">
    <div class="signature">
      Director<br>
      Career Groups Of Computer Education
    </div>

    <div class="signature">
      Controller of Examination
    </div>
  </div>

  <div class="footer">
    <span>www.careergroups.in</span>
    <span>LEARN | BUILD | GROW</span>
    <span>info@careergroups.info</span>
  </div>

</div>
</div>


<!-- MARK SHEET -->
<div class="page">
<div class="border">

  <div class="institute">
    CAREER GROUPS OF COMPUTER EDUCATION
  </div>

  <div class="tagline">LEARN • BUILD • GROW</div>

  <div class="info">
    An ISO 9001:2015 Certified Institution<br>
    Reg.No.: 24/21 | UDYAM-UP-16-0001084
  </div>

  <div class="courses">
    DCA | ADCA | TALLY | DTP | CCC |
    WEB DESIGN | PROGRAMMING | OFFICE
  </div>

  <div class="title">MARK SHEET</div>
  <div class="subtitle">COURSE WISE PERFORMANCE</div>

  <table class="details">
    <tr>
      <td>Student Name</td>
      <td>: Ram Dayal Bharti</td>
      <td>Certificate No.</td>
      <td>: 123456</td>
    </tr>

    <tr>
      <td>Father's Name</td>
      <td>: Kalpna Bharti</td>
      <td>Registration No.</td>
      <td>: CGCE-2024</td>
    </tr>

    <tr>
      <td>Mother's Name</td>
      <td>: Savitri Devi</td>
      <td>Date of Issue</td>
      <td>: 04 December 2026</td>
    </tr>

    <tr>
      <td>Date of Birth</td>
      <td>: 15 July 1998</td>
      <td>Duration</td>
      <td>: 6 MONTH</td>
    </tr>

    <tr>
      <td>Course Name</td>
      <td colspan="3">
        : Advanced Diploma in Computer Applications
      </td>
    </tr>

    <tr>
      <td>Session</td>
      <td colspan="3">: 2026 - 2027</td>
    </tr>
  </table>

  <table class="marks-table">
    <thead>
      <tr>
        <th>S.No.</th>
        <th>Subject / Module</th>
        <th>Max. Marks</th>
        <th>Obtained Marks</th>
        <th>Percentage</th>
        <th>Grade</th>
      </tr>
    </thead>

    <tbody>
      <tr>
        <td>1</td>
        <td>Written Examination</td>
        <td>100</td>
        <td>100</td>
        <td>100.00%</td>
        <td>A+</td>
      </tr>

      <tr style="font-weight:bold;background:#f3ead6">
        <td colspan="2">TOTAL</td>
        <td>100</td>
        <td>100</td>
        <td>100.00%</td>
        <td>A+</td>
      </tr>
    </tbody>
  </table>

  <div class="section-heading">
    GRADE SYSTEM
  </div>

  <table class="grade-table">
    <tr>
      <th>GRADE</th>
      <th>PERCENTAGE</th>
      <th>REMARKS</th>
    </tr>
    <tr><td>A+</td><td>90 - 100%</td><td>Excellent</td></tr>
    <tr><td>A</td><td>80 - 89%</td><td>Very Good</td></tr>
    <tr><td>B+</td><td>70 - 79%</td><td>Good</td></tr>
    <tr><td>B</td><td>60 - 69%</td><td>Average</td></tr>
    <tr><td>C</td><td>50 - 59%</td><td>Satisfactory</td></tr>
    <tr><td>D</td><td>33 - 49%</td><td>Pass</td></tr>
    <tr><td>F</td><td>Below 33%</td><td>Fail</td></tr>
  </table>

  <p style="font-size:12px">
    <strong>REMARKS:</strong>
    The candidate has successfully completed the course
    and demonstrated satisfactory academic performance.
  </p>

  <div class="result">RESULT: PASS</div>

  <div class="signatures">
    <div class="signature">
      Director<br>
      Career Groups Of Computer Education
    </div>

    <div class="signature">
      Controller of Examination
    </div>
  </div>

  <div class="footer">
    <span>www.careergroups.in</span>
    <span>LEARN | BUILD | GROW</span>
    <span>info@careergroups.info</span>
  </div>

</div>
</div>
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
