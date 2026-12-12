
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { jsPDF } from 'jspdf';

import { ApiService } from 'src/app/services/api-services';

type CertificateStatus = 'Verified' | 'Pending';

interface Exam {
  name: string;
  fullMarks: number;
  obtained: number;
}

interface StudentCertificate {
  _id?: string;
  id: string;

  serialNo?: string;
  registrationNo?: string;

  studentName: string;
  fatherName?: string;
  motherName?: string;
  dob?: string;
  email?: string;

  course: string;
  duration?: string;
  trainingCenter?: string;
  session?: string;

  issueDate: string;
  status: CertificateStatus;

  image: string;
  photo?: string;

  modules?: string[];
  exams?: Exam[];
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

  private readonly INSTITUTE =
    'CAREER GROUPS OF COMPUTER EDUCATION';

  private readonly TAGLINE = 'LEARN • BUILD • GROW';

  private readonly WEBSITE = 'www.careergroups.in';

  private readonly EMAIL = 'info@careergroups.info';

  private readonly VERIFY_URL =
    'https://careergroups.in/verify';

  private readonly COLORS = {
    navy: [22, 52, 94] as [number, number, number],
    darkNavy: [12, 32, 62] as [number, number, number],
    blue: [37, 99, 235] as [number, number, number],
    gold: [37, 99, 235] as [number, number, number],
    light: [239, 247, 246] as [number, number, number],
    lightBlue: [238, 244, 251] as [number, number, number],
    white: [255, 255, 255] as [number, number, number],
    text: [39, 52, 73] as [number, number, number],
    grey: [105, 117, 135] as [number, number, number],
    green: [0, 125, 71] as [number, number, number],
    red: [190, 45, 45] as [number, number, number]
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.getCertificates();
  }

  // ==========================================
  // GET REAL CERTIFICATE DATA
  // ==========================================

  getCertificates(): void {

    this.loading = true;
    this.errorMessage = '';

    this.api.get('/certificate/getDatacertificate').subscribe({

      next: (response: any) => {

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

        this.certificates = data.map((item: any) => {

          const exams: Exam[] = Array.isArray(item.exams)
            ? item.exams.map((exam: any) => ({
                name: exam.name ?? exam.subject ?? '',
                fullMarks: Number(exam.fullMarks) || 0,
                obtained: Number(
                  exam.obtained ??
                  exam.obtainedMarks ??
                  0
                )
              }))
            : [];

          const modules: string[] = Array.isArray(item.modules)
            ? item.modules.map((module: any) =>
                typeof module === 'string'
                  ? module
                  : module?.name ?? ''
              ).filter((module: string) => !!module)
            : [];

          return {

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

            motherName: item.motherName ?? '',

            dob: item.dob
              ? String(item.dob).substring(0, 10)
              : '',

            email: item.email ?? '',

            course: item.course ?? '',

            duration: item.duration ?? '',

            trainingCenter: item.trainingCenter ?? '',

            session: item.session ?? '',

            issueDate: item.issueDate
              ? String(item.issueDate).substring(0, 10)
              : '',

            image: item.photo ?? item.image ?? '',

            photo: item.photo ?? item.image ?? '',

            modules,

            exams,

            status:
              String(item.status ?? '').toLowerCase() === 'verified'
                ? 'Verified'
                : 'Pending'

          } as StudentCertificate;

        });

        this.currentPage = 1;
        this.loading = false;
      },

      error: (error: any) => {

        console.error('Certificate GET API Error:', error);

        this.errorMessage =
          error?.error?.message ||
          'Unable to load certificate records.';

        this.certificates = [];
        this.loading = false;
      }

    });
  }

  // ==========================================
  // REFRESH API DATA
  // ==========================================

  refreshCertificates(): void {
    this.getCertificates();
  }

  // ==========================================
  // STATISTICS
  // ==========================================

  get totalCount(): number {
    return this.certificates.length;
  }

  get verifiedCount(): number {
    return this.certificates.filter(
      certificate => certificate.status === 'Verified'
    ).length;
  }

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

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
        (certificate.course || '').toLowerCase() ===
        this.selectedCourse.toLowerCase();

      const matchesStatus =
        !this.selectedStatus ||
        certificate.status === this.selectedStatus;

      return matchesSearch && matchesCourse && matchesStatus;
    });
  }

  // ==========================================
  // PAGINATION
  // ==========================================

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

  // ==========================================
  // VERIFY CERTIFICATE
  // ==========================================

  // This changes only the current browser page state.
  verifyCertificate(certificate: StudentCertificate): void {

    if (certificate.status === 'Verified') {
      return;
    }

    certificate.status = 'Verified';
  }

  // ==========================================
  // DOWNLOAD CERTIFICATE PDF
  // TWO PAGES: CERTIFICATE + MARKSHEET
  // ==========================================

  async downloadCertificate(certificate: StudentCertificate): Promise<void> {
    this.errorMessage = '';

    try {
      if (!certificate) {
        throw new Error('Certificate information not found.');
      }

      if (!certificate.studentName) {
        throw new Error('Student name is missing.');
      }

      const pdf = await this.createSampleLayoutPdf(certificate);
      const filename = (
        certificate.serialNo ||
        certificate.id ||
        certificate.registrationNo ||
        certificate.studentName
      ).replace(/[^a-zA-Z0-9_-]/g, '_');

      pdf.save(`CGCE_Certificate_${filename}.pdf`);
    } catch (error: any) {
      console.error('PDF DOWNLOAD ERROR:', error);
      this.errorMessage =
        error?.message ||
        'Unable to generate certificate PDF. Please try again.';
    }
  }

  private async createSampleLayoutPdf(
    certificate: StudentCertificate
  ): Promise<jsPDF> {
    const [{ jsPDF }, { default: autoTable }, QRCode] = await Promise.all([
      import('jspdf'),
      import('jspdf-autotable'),
      import('qrcode')
    ]);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const studentName = certificate.studentName;
    const registrationNo = certificate.registrationNo || '';
    const serialNo = certificate.serialNo || certificate.id || '';
    const course = certificate.course || '';
    const duration = certificate.duration || '';
    const issueDate = this.formatDate(certificate.issueDate);
    const session = certificate.session || '';
    const fatherName = certificate.fatherName || '';
    const motherName = certificate.motherName || '';
    const dob = this.formatDate(certificate.dob || '');
    const exams = certificate.exams || [];
    const modules = certificate.modules || [];
    const totalMarks = exams.reduce(
      (sum, exam) => sum + (Number(exam.fullMarks) || 0),
      0
    );
    const obtainedMarks = exams.reduce(
      (sum, exam) => sum + (Number(exam.obtained) || 0),
      0
    );
    const percentage = totalMarks > 0
      ? (obtainedMarks / totalMarks) * 100
      : 0;
    const grade = this.getGrade(percentage);
    const result = percentage >= 33 ? 'PASS' : 'FAIL';

    let logo = '';
    try {
      logo = await this.loadPdfImage('assets/image/logo.png');
    } catch (error) {
      console.warn('Institute logo could not be loaded:', error);
    }

    let watermark = '';
    if (logo) {
      try {
        watermark = await this.createFadedWatermark(logo);
      } catch (error) {
        console.warn('Institute watermark could not be created:', error);
      }
    }

    let studentPhoto = '';
    const photoPath = certificate.photo || certificate.image;
    if (photoPath) {
      try {
        studentPhoto = await this.loadStudentPhoto(photoPath, 23, 30);
      } catch (error) {
        console.warn('Student photo could not be loaded:', error);
      }
    }

    const verificationId = encodeURIComponent(
      certificate._id || serialNo || registrationNo
    );
    const qrCode = await QRCode.toDataURL(
      `${this.VERIFY_URL}?id=${verificationId}`,
      { width: 300, margin: 1, errorCorrectionLevel: 'H' }
    );

    this.drawCertificateBackground(pdf);
    this.drawCertificateHeader(pdf, logo, pageWidth);
    this.drawCertificateWatermark(pdf, pageWidth, watermark);
    this.drawCertificateTitle(pdf, pageWidth, 'CERTIFICATE', 'OF COURSE COMPLETION');

    pdf.setTextColor(...this.COLORS.text);
    pdf.setFont('times', 'normal');
    pdf.setFontSize(13.5);
    pdf.text('This is to certify that', 42, 85);

    pdf.setTextColor(...this.COLORS.navy);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(18);
    const nameLines = pdf.splitTextToSize(studentName.toUpperCase(), 112).slice(0, 2);
    const nameY = 95;
    pdf.text(nameLines, 42, nameY);

    pdf.setTextColor(...this.COLORS.text);
    pdf.setFont('times', 'normal');
    pdf.setFontSize(13.5);
    const completionY = 104 + Math.max(0, nameLines.length - 1) * 8;
    pdf.text('has successfully completed the', 42, completionY, { maxWidth: 112 });

    pdf.setTextColor(...this.COLORS.navy);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(13.5);
    const courseTitle = /advanced diploma in computer applications/i.test(course) &&
      !/\bADCA\b/i.test(course)
      ? `${course} (ADCA)`
      : course;
    const courseLines = pdf.splitTextToSize(
      (courseTitle || 'N/A').toUpperCase(),
      112
    ).slice(0, 2);
    const courseY = completionY + 7;
    pdf.text(courseLines, 42, courseY);

    pdf.setTextColor(...this.COLORS.text);
    pdf.setFont('times', 'normal');
    pdf.setFontSize(13.5);
    const descriptionLines = pdf.splitTextToSize(
      'with dedication and commitment, demonstrating the required knowledge and skills throughout the course.',
      112
    );
    const descriptionY = courseY + Math.max(0, courseLines.length - 1) * 6 + 7;
    pdf.text(descriptionLines, 42, descriptionY);

    pdf.setDrawColor(...this.COLORS.blue);
    pdf.setLineWidth(0.7);
    pdf.roundedRect(165, 83, 27, 34, 2, 2, 'S');
    if (studentPhoto) {
      pdf.addImage(studentPhoto, 'JPEG', 167, 85, 23, 30);
    } else {
      pdf.setFillColor(...this.COLORS.lightBlue);
      pdf.rect(167, 85, 23, 30, 'F');
      pdf.setTextColor(...this.COLORS.grey);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7);
      pdf.text('PHOTO', 178.5, 101, { align: 'center' });
    }

    const certificateDetails: Array<[string, string]> = [
      ['Student Registration No.', registrationNo || 'N/A'],
      ['Certificate No.', serialNo || 'N/A'],
      ['Course Duration', duration || 'N/A'],
      ['Grade / Result', `${grade} / ${percentage.toFixed(2)}%`],
      ['Issue Date', issueDate || 'N/A'],
      ['Session', session || 'N/A']
    ];
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    certificateDetails.forEach(([label, value], index) => {
      const y = 145 + index * 7;
      pdf.setTextColor(...this.COLORS.text);
      pdf.setFont('helvetica', 'bold');
      pdf.text(label, 24, y);
      pdf.text(':', 76, y);
      pdf.setFont('helvetica', 'normal');
      pdf.text(value, 80, y, { maxWidth: 105 });
    });

    pdf.setDrawColor(...this.COLORS.navy);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(19, 188, pageWidth - 38, 28, 2, 2, 'S');
    pdf.setFillColor(...this.COLORS.navy);
    pdf.roundedRect(19, 188, 67, 8, 2, 2, 'F');
    pdf.setTextColor(...this.COLORS.white);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.text('COURSE MODULES COVERED', 23, 193.5);
    pdf.setTextColor(...this.COLORS.text);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    const moduleText = modules.length ? modules.join('  |  ') : course || 'N/A';
    pdf.setFillColor(...this.COLORS.blue);
    pdf.circle(24, 203, 0.9, 'F');
    pdf.text(pdf.splitTextToSize(moduleText, pageWidth - 55).slice(0, 2), 29, 203);

    pdf.setTextColor(...this.COLORS.navy);
    pdf.setFont('times', 'italic');
    pdf.setFontSize(12);
    pdf.text(
      'We wish you a bright future and success in your career.',
      pageWidth / 2,
      226,
      { align: 'center', maxWidth: 175 }
    );
    this.drawVerificationQr(pdf, qrCode, 20, 232, 20);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.text('SCAN TO VERIFY', 30, 256, { align: 'center' });
    this.drawSampleSignatures(pdf, pageWidth, 247);
    this.drawFooter(pdf, pageWidth, pageHeight);

    pdf.addPage('a4', 'portrait');
    this.drawCertificateBackground(pdf);
    this.drawCertificateHeader(pdf, logo, pageWidth);
    this.drawCertificateTitle(pdf, pageWidth, 'MARK SHEET', 'COURSE WISE PERFORMANCE');

    pdf.setDrawColor(196, 209, 224);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(17, 76, pageWidth - 34, 34, 2.5, 2.5, 'S');
    pdf.line(pageWidth / 2, 78, pageWidth / 2, 108);

    autoTable(pdf, {
      startY: 77,
      margin: { left: 17, right: 17 },
      tableWidth: pageWidth - 34,
      theme: 'plain',
      body: [
        ['Student Name', `: ${studentName}`, 'Certificate No.', `: ${serialNo || 'N/A'}`],
        ["Father's Name", `: ${fatherName || 'N/A'}`, 'Student Registration No.', `: ${registrationNo || 'N/A'}`],
        ["Mother's Name", `: ${motherName || 'N/A'}`, 'Date of Issue', `: ${issueDate || 'N/A'}`],
        ['Date of Birth', `: ${dob || 'N/A'}`, 'Duration', `: ${duration || 'N/A'}`],
        ['Course Name', `: ${course || 'N/A'}`, 'Session', `: ${session || 'N/A'}`]
      ],
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 1.2,
        minCellHeight: 6.2,
        valign: 'middle',
        textColor: this.COLORS.text,
        lineWidth: 0
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 28 },
        1: { cellWidth: 60 },
        2: { fontStyle: 'bold', cellWidth: 47 },
        3: { cellWidth: 'auto' }
      }
    });

    const marksRows = exams.length
      ? exams.map((exam, index) => {
          const full = Number(exam.fullMarks) || 0;
          const obtained = Number(exam.obtained) || 0;
          const examPercentage = full > 0 ? (obtained / full) * 100 : 0;
          return [
            index + 1,
            exam.name || 'Examination',
            full,
            obtained,
            `${examPercentage.toFixed(2)}%`,
            this.getGrade(examPercentage)
          ];
        })
      : [[1, 'Examination', 0, 0, '0.00%', 'F']];
    marksRows.push([
      '',
      'TOTAL',
      totalMarks,
      obtainedMarks,
      `${percentage.toFixed(2)}%`,
      grade
    ]);

    autoTable(pdf, {
      startY: 112,
      margin: { left: 17, right: 17 },
      head: [['S.No.', 'Subject / Module', 'Max. Marks', 'Obtained Marks', 'Percentage', 'Grade']],
      body: marksRows,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 9.2,
        cellPadding: 1.6,
        textColor: this.COLORS.text,
        halign: 'center',
        lineColor: [196, 209, 224],
        lineWidth: 0.25
      },
      headStyles: {
        fillColor: this.COLORS.navy,
        textColor: this.COLORS.white,
        fontStyle: 'bold',
        fontSize: 8.2
      },
      alternateRowStyles: {
        fillColor: [242, 246, 252]
      },
      columnStyles: {
        0: { cellWidth: 12 },
        1: { halign: 'left' },
        2: { cellWidth: 22 },
        3: { cellWidth: 25 },
        4: { cellWidth: 23 },
        5: { cellWidth: 17 }
      },
      didParseCell: (data: any) => {
        if (data.section === 'body' && data.row.index === marksRows.length - 1) {
          data.cell.styles.fillColor = this.COLORS.navy;
          data.cell.styles.textColor = this.COLORS.white;
          data.cell.styles.fontStyle = 'bold';
        }
      }
    });

    const tableEndY = (pdf as any).lastAutoTable.finalY as number;
    const gradeTop = Math.max(158, tableEndY + 6);
    pdf.setDrawColor(...this.COLORS.navy);
    pdf.setFillColor(...this.COLORS.navy);
    pdf.roundedRect(17, gradeTop, 94, 8, 2, 2, 'F');
    pdf.roundedRect(116, gradeTop, 53, 8, 2, 2, 'F');
    pdf.setTextColor(...this.COLORS.white);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.text('GRADE SYSTEM', 21, gradeTop + 5.5);
    pdf.text('REMARKS', 120, gradeTop + 5.5);

    autoTable(pdf, {
      startY: gradeTop + 8,
      margin: { left: 17 },
      tableWidth: 94,
      theme: 'plain',
      head: [['GRADE', 'PERCENTAGE', 'REMARKS']],
      body: [
        ['A+', '90 - 100%', 'Excellent'],
        ['A', '80 - 89%', 'Very Good'],
        ['B+', '70 - 79%', 'Good'],
        ['B', '60 - 69%', 'Average'],
        ['C', '50 - 59%', 'Satisfactory'],
        ['D', '33 - 49%', 'Pass'],
        ['F', 'Below 33%', 'Fail']
      ],
      styles: { font: 'helvetica', fontSize: 8.2, cellPadding: 1.2, textColor: this.COLORS.text },
      headStyles: { fillColor: this.COLORS.lightBlue, textColor: this.COLORS.navy, fontStyle: 'bold', fontSize: 8.2 },
      columnStyles: {
        0: { cellWidth: 18, fontStyle: 'bold', halign: 'left' },
        1: { cellWidth: 35, halign: 'left' },
        2: { halign: 'left' }
      },
      alternateRowStyles: { fillColor: [242, 246, 252] }
    });

    const gradeEndY = (pdf as any).lastAutoTable.finalY as number;
    pdf.setDrawColor(196, 209, 224);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(17, gradeTop, 94, gradeEndY - gradeTop, 1.5, 1.5, 'S');
    pdf.setDrawColor(196, 209, 224);
    pdf.setFillColor(...this.COLORS.lightBlue);
    pdf.roundedRect(116, gradeTop + 8, 53, gradeEndY - gradeTop - 8, 1.5, 1.5, 'FD');
    pdf.setTextColor(...this.COLORS.text);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text(
      pdf.splitTextToSize(
        'The candidate has successfully completed the course and demonstrated satisfactory academic performance.',
        40
      ),
      121,
      gradeTop + 19
    );
    pdf.setTextColor(...(result === 'PASS' ? this.COLORS.green : this.COLORS.red));
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.text(`RESULT: ${result}`, 121, gradeEndY - 3);

    this.drawCertificateWatermark(pdf, pageWidth, watermark);
    this.drawVerificationQr(pdf, qrCode, 20, 239, 20);
    pdf.setTextColor(...this.COLORS.navy);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.text('SCAN TO VERIFY', 30, 263, { align: 'center' });
    this.drawSampleSignatures(pdf, pageWidth, 250);
    this.drawFooter(pdf, pageWidth, pageHeight);

    return pdf;
  }

  private async downloadCertificateLegacy(
    certificate: StudentCertificate
  ): Promise<void> {

    this.errorMessage = '';

    try {
      const [{ jsPDF }, { default: autoTable }, QRCode] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
        import('qrcode')
      ]);

      if (!certificate) {
        throw new Error('Certificate information not found.');
      }

      if (!certificate.studentName) {
        throw new Error('Student name is missing.');
      }

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const studentName = certificate.studentName || '';

      const serialNo =
        certificate.serialNo ||
        certificate.id ||
        '';

      const registrationNo =
        certificate.registrationNo || '';

      const course = certificate.course || '';

      const issueDate = this.formatDate(certificate.issueDate);

      const duration = certificate.duration || '';

      const session = certificate.session || '';

      const fatherName = certificate.fatherName || '';

      const motherName = certificate.motherName || '';

      const dob = this.formatDate(certificate.dob || '');

      const modules = certificate.modules || [];

      const exams = certificate.exams || [];

      const totalMarks = exams.reduce(
        (sum, exam) => sum + Number(exam.fullMarks || 0),
        0
      );

      const obtainedMarks = exams.reduce(
        (sum, exam) => sum + Number(exam.obtained || 0),
        0
      );

      const percentage = totalMarks > 0
        ? (obtainedMarks / totalMarks) * 100
        : 0;

      const grade = this.getGrade(percentage);

      const result = percentage >= 33 ? 'PASS' : 'FAIL';

      // Load institute logo.
      // If the logo is unavailable, PDF generation continues.
      let logo = '';

      try {
        logo = await this.loadPdfImage('assets/image/logo.png');
      } catch (error) {
        console.warn('Institute logo could not be loaded:', error);
      }

      // Generate QR code for verification.
      const verificationId = encodeURIComponent(
        certificate._id || serialNo || registrationNo
      );

      const qrUrl =
        `${this.VERIFY_URL}?id=${verificationId}`;

      const qrCode = await QRCode.toDataURL(qrUrl, {
        width: 300,
        margin: 1,
        errorCorrectionLevel: 'H'
      });

      // ======================================
      // PAGE 1: CERTIFICATE
      // ======================================

      this.drawCertificateBackground(pdf);

      this.drawCertificateHeader(
        pdf,
        logo,
        pageWidth
      );

      // Certificate ribbon
      pdf.setFillColor(...this.COLORS.navy);

      pdf.roundedRect(
        48,
        64,
        pageWidth - 96,
        13,
        2,
        2,
        'F'
      );

      pdf.setTextColor(...this.COLORS.white);
      pdf.setFont('times', 'bold');
      pdf.setFontSize(17);

      pdf.text(
        'CERTIFICATE OF COURSE COMPLETION',
        pageWidth / 2,
        72.5,
        { align: 'center' }
      );

      // Certificate content
      pdf.setTextColor(...this.COLORS.text);
      pdf.setFont('times', 'normal');
      pdf.setFontSize(17);

      pdf.text(
        'This is to certify that',
        pageWidth / 2,
        94,
        { align: 'center' }
      );

      // Student name
      pdf.setTextColor(...this.COLORS.navy);
      pdf.setFont('times', 'bold');
      pdf.setFontSize(25);

      pdf.text(
        studentName.toUpperCase(),
        pageWidth / 2,
        108,
        { align: 'center', maxWidth: 220 }
      );

      pdf.setDrawColor(...this.COLORS.gold);
      pdf.setLineWidth(0.7);

      pdf.line(
        65,
        112,
        pageWidth - 65,
        112
      );

      // Completion message
      pdf.setTextColor(...this.COLORS.text);
      pdf.setFont('times', 'normal');
      pdf.setFontSize(18);

      pdf.text(
        'has successfully completed the course',
        pageWidth / 2,
        124,
        { align: 'center' }
      );

      // Course name
      pdf.setTextColor(...this.COLORS.blue);
      pdf.setFont('times', 'bold');
      pdf.setFontSize(20);

      pdf.text(
        course,
        pageWidth / 2,
        137,
        {
          align: 'center',
          maxWidth: 230
        }
      );

      // Details table
      autoTable(pdf, {

        startY: 147,

        margin: {
          left: 32,
          right: 32
        },

        theme: 'grid',

        head: [],

        body: [

          [
            'Registration No.',
            registrationNo || 'N/A',
            'Certificate No.',
            serialNo || 'N/A'
          ],

          [
            'Course Duration',
            duration || 'N/A',
            'Grade / Result',
            `${grade} / ${percentage.toFixed(2)}%`
          ],

          [
            'Issue Date',
            issueDate || 'N/A',
            'Session',
            session || 'N/A'
          ]

        ],

        styles: {
          font: 'helvetica',
          fontSize: 9,
          cellPadding: 3,
          textColor: this.COLORS.text,
          lineColor: [210, 220, 232],
          lineWidth: 0.2
        },

        columnStyles: {

          0: {
            fontStyle: 'bold',
            cellWidth: 42
          },

          1: {
            cellWidth: 65
          },

          2: {
            fontStyle: 'bold',
            cellWidth: 38
          },

          3: {
            cellWidth: 'auto'
          }

        },

        didParseCell: (data: any) => {

          if (data.column.index === 0 ||
              data.column.index === 2) {

            data.cell.styles.fillColor =
              this.COLORS.lightBlue;
          }
        }

      });

      // Course modules
      pdf.setFillColor(...this.COLORS.lightBlue);

      pdf.roundedRect(
        32,
        184,
        pageWidth - 64,
        9,
        1.5,
        1.5,
        'F'
      );

      pdf.setTextColor(...this.COLORS.navy);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);

      pdf.text(
        'COURSE MODULES COVERED',
        pageWidth / 2,
        190,
        { align: 'center' }
      );

      const moduleText = modules.length
        ? modules.join('  |  ')
        : 'Course modules not provided';

      pdf.setTextColor(...this.COLORS.text);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);

      const moduleLines = pdf.splitTextToSize(
        moduleText,
        pageWidth - 75
      );

      pdf.text(
        moduleLines.slice(0, 2),
        pageWidth / 2,
        200,
        { align: 'center' }
      );

      // QR code
      pdf.addImage(
        qrCode,
        'PNG',
        pageWidth - 39,
        210,
        22,
        22
      );

      pdf.setTextColor(...this.COLORS.grey);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7.5);

      pdf.text(
        'SCAN TO VERIFY',
        pageWidth - 28,
        234,
        { align: 'center' }
      );

      // Signature lines
      this.drawSignature(
        pdf,
        65,
        226,
        'Director',
        'Career Groups Of Computer Education'
      );

      this.drawSignature(
        pdf,
        pageWidth - 65,
        226,
        'Controller of Examination',
        ''
      );

      // Certificate footer
      this.drawFooter(pdf, pageWidth, pageHeight);

      // ======================================
      // PAGE 2: MARKSHEET
      // ======================================

      pdf.addPage('a4', 'landscape');

      this.drawCertificateBackground(pdf);

      this.drawCertificateHeader(
        pdf,
        logo,
        pageWidth
      );

      pdf.setFillColor(...this.COLORS.navy);

      pdf.roundedRect(
        48,
        64,
        pageWidth - 96,
        13,
        2,
        2,
        'F'
      );

      pdf.setTextColor(...this.COLORS.white);
      pdf.setFont('times', 'bold');
      pdf.setFontSize(18);

      pdf.text(
        'MARK SHEET',
        pageWidth / 2,
        72.5,
        { align: 'center' }
      );

      pdf.setTextColor(...this.COLORS.blue);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);

      pdf.text(
        'COURSE WISE PERFORMANCE',
        pageWidth / 2,
        84,
        { align: 'center' }
      );

      // Student information
      autoTable(pdf, {

        startY: 90,

        margin: {
          left: 25,
          right: 25
        },

        theme: 'grid',

        body: [

          [
            'Student Name',
            studentName,
            'Certificate No.',
            serialNo || 'N/A'
          ],

          [
            "Father's Name",
            fatherName || 'N/A',
            'Registration No.',
            registrationNo || 'N/A'
          ],

          [
            "Mother's Name",
            motherName || 'N/A',
            'Date of Issue',
            issueDate || 'N/A'
          ],

          [
            'Date of Birth',
            dob || 'N/A',
            'Course Duration',
            duration || 'N/A'
          ],

          [
            'Course Name',
            {
              content: course,
              colSpan: 3
            },
            '',
            ''
          ],

          [
            'Session',
            {
              content: session || 'N/A',
              colSpan: 3
            },
            '',
            ''
          ]

        ],

        styles: {
          font: 'helvetica',
          fontSize: 8.5,
          cellPadding: 2.5,
          textColor: this.COLORS.text,
          lineColor: [210, 220, 232],
          lineWidth: 0.2
        },

        columnStyles: {

          0: {
            fontStyle: 'bold',
            fillColor: this.COLORS.lightBlue,
            cellWidth: 35
          },

          1: {
            cellWidth: 65
          },

          2: {
            fontStyle: 'bold',
            fillColor: this.COLORS.lightBlue,
            cellWidth: 35
          },

          3: {
            cellWidth: 'auto'
          }

        }

      });

      // ======================================
      // EXAMINATION MARKS TABLE
      // ======================================

      const marksRows = exams.length
        ? exams.map((exam, index) => {

            const full = Number(exam.fullMarks) || 0;
            const obtained = Number(exam.obtained) || 0;

            const examPercentage = full > 0
              ? (obtained / full) * 100
              : 0;

            return [

              index + 1,

              exam.name || 'Examination',

              full,

              obtained,

              `${examPercentage.toFixed(2)}%`,

              this.getGrade(examPercentage)

            ];

          })
        : [
            [
              1,
              'Examination details not provided by API',
              0,
              0,
              '0.00%',
              'F'
            ]
          ];

      marksRows.push([

        '',

        'TOTAL',

        totalMarks,

        obtainedMarks,

        `${percentage.toFixed(2)}%`,

        grade

      ]);

      autoTable(pdf, {

        startY: 145,

        margin: {
          left: 25,
          right: 25
        },

        head: [[
          'S.No.',
          'Subject / Module',
          'Max. Marks',
          'Obtained Marks',
          'Percentage',
          'Grade'
        ]],

        body: marksRows,

        theme: 'grid',

        styles: {
          font: 'helvetica',
          fontSize: 8.5,
          cellPadding: 3,
          textColor: this.COLORS.text,
          halign: 'center',
          lineColor: [210, 220, 232],
          lineWidth: 0.2
        },

        headStyles: {
          fillColor: this.COLORS.navy,
          textColor: this.COLORS.white,
          fontStyle: 'bold',
          halign: 'center'
        },

        columnStyles: {

          0: {
            cellWidth: 18
          },

          1: {
            halign: 'left'
          },

          2: {
            cellWidth: 35
          },

          3: {
            cellWidth: 38
          },

          4: {
            cellWidth: 35
          },

          5: {
            cellWidth: 25
          }

        },

        didParseCell: (data: any) => {

          if (
            data.section === 'body' &&
            data.row.index === marksRows.length - 1
          ) {

            data.cell.styles.fillColor =
              this.COLORS.lightBlue;

            data.cell.styles.fontStyle = 'bold';
          }
        }

      });

      // Grade system
      const gradeStartY = 181;

      pdf.setFillColor(...this.COLORS.lightBlue);

      pdf.roundedRect(
        25,
        gradeStartY,
        pageWidth - 50,
        8,
        1,
        1,
        'F'
      );

      pdf.setTextColor(...this.COLORS.navy);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9.5);

      pdf.text(
        'GRADE SYSTEM',
        pageWidth / 2,
        gradeStartY + 5.5,
        { align: 'center' }
      );

      autoTable(pdf, {

        startY: gradeStartY + 10,

        margin: {
          left: 65,
          right: 65
        },

        theme: 'grid',

        head: [[
          'GRADE',
          'PERCENTAGE',
          'REMARKS'
        ]],

        body: [

          ['A+', '90 - 100%', 'Excellent'],
          ['A', '80 - 89%', 'Very Good'],
          ['B+', '70 - 79%', 'Good'],
          ['B', '60 - 69%', 'Average'],
          ['C', '50 - 59%', 'Satisfactory'],
          ['D', '33 - 49%', 'Pass'],
          ['F', 'Below 33%', 'Fail']

        ],

        styles: {
          font: 'helvetica',
          fontSize: 7,
          cellPadding: 1.5,
          halign: 'center',
          textColor: this.COLORS.text
        },

        headStyles: {
          fillColor: this.COLORS.navy,
          textColor: this.COLORS.white
        }

      });

      // Result
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(13);

      pdf.setTextColor(
        ...(result === 'PASS'
          ? this.COLORS.green
          : this.COLORS.red)
      );

      pdf.text(
        `RESULT: ${result}`,
        pageWidth / 2,
        239,
        { align: 'center' }
      );

      // Marksheet footer
      this.drawFooter(pdf, pageWidth, pageHeight);

      // ======================================
      // SAVE PDF
      // ======================================

      const safeSerial = (
        serialNo ||
        registrationNo ||
        studentName
      ).replace(/[^a-zA-Z0-9_-]/g, '_');

      pdf.save(`CGCE_Certificate_${safeSerial}.pdf`);

    } catch (error: any) {

      console.error('PDF DOWNLOAD ERROR:', error);

      this.errorMessage =
        error?.message ||
        'Unable to generate certificate PDF. Please try again.';
    }
  }

  // ==========================================
  // PDF BACKGROUND AND FRAME
  // ==========================================

  private drawCertificateWatermark(
    pdf: jsPDF,
    pageWidth: number,
    watermark: string
  ): void {
    if (watermark) {
      pdf.addImage(watermark, 'PNG', pageWidth / 2 - 52, 124, 104, 104);
      return;
    }

    pdf.setTextColor(226, 237, 247);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(88);
    pdf.text('CG', pageWidth / 2, 185, { align: 'center' });
  }

  private createFadedWatermark(source: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }

        context.globalAlpha = 0.12;
        context.drawImage(image, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      image.onerror = () => reject(new Error('Unable to load watermark image.'));
      image.src = source;
    });
  }

  private drawCertificateTitle(
    pdf: jsPDF,
    pageWidth: number,
    title: string,
    subtitle: string
  ): void {
    pdf.setFillColor(...this.COLORS.darkNavy);
    pdf.roundedRect(35, 56, pageWidth - 70, 18, 2, 2, 'F');
    pdf.setTextColor(...this.COLORS.white);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(18);
    pdf.text(title, pageWidth / 2, 64, { align: 'center' });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11.5);
    pdf.text(subtitle, pageWidth / 2, 70, { align: 'center' });
  }

  private drawSampleSignatures(
    pdf: jsPDF,
    pageWidth: number,
    y: number
  ): void {
    this.drawSignature(pdf, pageWidth * 0.39, y, 'Director', 'Career Groups Of Computer Education');
    const controllerCenter = pageWidth * 0.78;
    pdf.setTextColor(...this.COLORS.navy);
    pdf.setFont('times', 'italic');
    pdf.setFontSize(15);
    pdf.text('Sandeep Yadav', controllerCenter, y - 2, {
      align: 'center',
      maxWidth: 48
    });
    this.drawSignature(pdf, controllerCenter, y, 'Controller of Examination', '');
  }

  private drawVerificationQr(
    pdf: jsPDF,
    qrCode: string,
    x: number,
    y: number,
    size: number
  ): void {
    const padding = 1.5;
    pdf.setFillColor(...this.COLORS.white);
    pdf.setDrawColor(...this.COLORS.navy);
    pdf.setLineWidth(0.45);
    pdf.rect(
      x - padding,
      y - padding,
      size + padding * 2,
      size + padding * 2,
      'FD'
    );
    pdf.addImage(qrCode, 'PNG', x, y, size, size);
  }

  private drawCertificateBackground(pdf: jsPDF): void {

    const width = pdf.internal.pageSize.getWidth();
    const height = pdf.internal.pageSize.getHeight();

    pdf.setFillColor(...this.COLORS.light);

    pdf.rect(
      0,
      0,
      width,
      height,
      'F'
    );

    pdf.setDrawColor(...this.COLORS.navy);
    pdf.setLineWidth(1.2);

    pdf.rect(
      5,
      5,
      width - 10,
      height - 10,
      'S'
    );

    pdf.setDrawColor(...this.COLORS.gold);
    pdf.setLineWidth(0.6);

    pdf.rect(
      8,
      8,
      width - 16,
      height - 16,
      'S'
    );

    pdf.setDrawColor(...this.COLORS.navy);
    pdf.setLineWidth(0.25);

    pdf.rect(
      11,
      11,
      width - 22,
      height - 22,
      'S'
    );
  }

  // ==========================================
  // PDF HEADER
  // ==========================================

  private drawCertificateHeader(
    pdf: jsPDF,
    logo: string,
    pageWidth: number
  ): void {
    // Logo
    if (logo) {
      try {
        pdf.addImage(
          logo,
          this.getImageFormat(logo),
          14,
          12,
          24,
          24
        );
      } catch (error) {
        console.warn('Unable to add logo:', error);
        this.drawLogoFallback(pdf);
      }
    } else {
      this.drawLogoFallback(pdf);
    }

    pdf.setDrawColor(210, 221, 231);
    pdf.setLineWidth(0.35);
    pdf.line(48, 13, 48, 38);
    pdf.line(pageWidth - 75, 13, pageWidth - 75, 38);

    const headerCenter = (48 + pageWidth - 75) / 2;
    pdf.setTextColor(...this.COLORS.navy);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(19);
    pdf.text('CAREER GROUPS', headerCenter, 19, { align: 'center' });
    pdf.setTextColor(...this.COLORS.blue);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text('OF COMPUTER EDUCATION', headerCenter, 25, { align: 'center' });

    pdf.setTextColor(...this.COLORS.text);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.text(this.TAGLINE, headerCenter, 31, { align: 'center' });
    pdf.setTextColor(...this.COLORS.grey);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text('An ISO 9001:2015 Certified Institution', headerCenter, 37, { align: 'center' });

    pdf.setTextColor(...this.COLORS.navy);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10.5);
    pdf.text('Reg.No.: 24/21', pageWidth - 14, 20, { align: 'right' });
    pdf.setTextColor(...this.COLORS.blue);
    pdf.setFontSize(10);
    pdf.text('UDYAM-UP-16-0001084', pageWidth - 14, 27, { align: 'right' });

    pdf.setFillColor(...this.COLORS.navy);
    pdf.roundedRect(17, 44, pageWidth - 34, 8, 1.5, 1.5, 'F');
    pdf.setTextColor(...this.COLORS.white);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.8);
    pdf.text(
      'DCA  |  ADCA  |  TALLY  |  DTP  |  CCC  |  WEB DESIGN  |  PROGRAMMING  |  OFFICE',
      pageWidth / 2,
      49.2,
      { align: 'center', maxWidth: pageWidth - 40 }
    );
  }

  // ==========================================
  // LOGO FALLBACK
  // ==========================================

  private drawLogoFallback(pdf: jsPDF): void {

    pdf.setFillColor(...this.COLORS.navy);

    pdf.circle(
      30,
      28,
      12,
      'F'
    );

    pdf.setTextColor(...this.COLORS.white);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(15);

    pdf.text(
      'CG',
      30,
      33,
      { align: 'center' }
    );
  }

  // ==========================================
  // SIGNATURE
  // ==========================================

  private drawSignature(
    pdf: jsPDF,
    centerX: number,
    y: number,
    title: string,
    subtitle: string
  ): void {

    pdf.setDrawColor(...this.COLORS.text);
    pdf.setLineWidth(0.35);

    pdf.line(
      centerX - 25,
      y,
      centerX + 25,
      y
    );

    pdf.setTextColor(...this.COLORS.navy);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);

    pdf.text(
      title,
      centerX,
      y + 5,
      { align: 'center' }
    );

    if (subtitle) {

      pdf.setTextColor(...this.COLORS.grey);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(7.5);

      pdf.text(
        subtitle,
        centerX,
        y + 9,
        {
          align: 'center',
          maxWidth: 75
        }
      );
    }
  }

  // ==========================================
  // PDF FOOTER
  // ==========================================

  private drawFooter(
    pdf: jsPDF,
    pageWidth: number,
    pageHeight: number
  ): void {

    const footerHeight = 8;
    const top = pageHeight - 11 - footerHeight;
    pdf.setFillColor(...this.COLORS.navy);
    pdf.rect(11, top, pageWidth - 22, footerHeight, 'F');

    pdf.setTextColor(...this.COLORS.white);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);

    pdf.text(
      this.WEBSITE,
      25,
      top + 4.5
    );

    pdf.text(
      this.EMAIL,
      pageWidth / 2,
      top + 4.5,
      { align: 'center' }
    );

    pdf.text(
      'LEARN | BUILD | GROW',
      pageWidth - 25,
      top + 4.5,
      { align: 'right' }
    );
  }

  // ==========================================
  // LOAD IMAGE FOR PDF
  // ==========================================

  private loadStudentPhoto(
    path: string,
    targetWidth: number,
    targetHeight: number
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';

      image.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 460;
          canvas.height = 600;

          const context = canvas.getContext('2d');
          if (!context) {
            reject(new Error('Canvas context unavailable.'));
            return;
          }

          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);

          const targetRatio = targetWidth / targetHeight;
          const sourceRatio = image.naturalWidth / image.naturalHeight;
          let sourceX = 0;
          let sourceY = 0;
          let sourceWidth = image.naturalWidth;
          let sourceHeight = image.naturalHeight;

          if (sourceRatio > targetRatio) {
            sourceWidth = image.naturalHeight * targetRatio;
            sourceX = (image.naturalWidth - sourceWidth) / 2;
          } else {
            sourceHeight = image.naturalWidth / targetRatio;
            sourceY = (image.naturalHeight - sourceHeight) / 2;
          }

          context.drawImage(
            image,
            sourceX,
            sourceY,
            sourceWidth,
            sourceHeight,
            0,
            0,
            canvas.width,
            canvas.height
          );

          resolve(canvas.toDataURL('image/jpeg', 0.95));
        } catch (error) {
          reject(error);
        }
      };

      image.onerror = () => {
        reject(new Error(`Student photo not found: ${path}`));
      };

      image.src = path;
    });
  }

  private loadPdfImage(
    path: string,
    outputFormat: 'PNG' | 'JPEG' = path.toLowerCase().endsWith('.png') ? 'PNG' : 'JPEG',
    removeWhiteBackground = false
  ): Promise<string> {

    return new Promise((resolve, reject) => {

      const image = new Image();
      image.crossOrigin = 'anonymous';

      image.onload = () => {

        try {

          const canvas = document.createElement('canvas');

          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;

          const context = canvas.getContext('2d');

          if (!context) {
            reject(new Error('Canvas context unavailable.'));
            return;
          }

          context.drawImage(
            image,
            0,
            0
          );

          if (removeWhiteBackground) {
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            for (let index = 0; index < imageData.data.length; index += 4) {
              const isWhite =
                imageData.data[index] > 245 &&
                imageData.data[index + 1] > 245 &&
                imageData.data[index + 2] > 245;
              if (isWhite) {
                imageData.data[index + 3] = 0;
              }
            }
            context.putImageData(imageData, 0, 0);
          }

          const mimeType = outputFormat === 'PNG' ? 'image/png' : 'image/jpeg';

          resolve(
            canvas.toDataURL(mimeType, 0.95)
          );

        } catch (error) {

          reject(error);
        }
      };

      image.onerror = () => {
        reject(new Error(`Image not found: ${path}`));
      };

      image.src = path;
    });
  }

  // ==========================================
  // PDF IMAGE FORMAT
  // ==========================================

  private getImageFormat(
    image: string
  ): 'PNG' | 'JPEG' {

    return image.startsWith('data:image/png')
      ? 'PNG'
      : 'JPEG';
  }

  // ==========================================
  // DATE FORMAT
  // ==========================================

  formatDate(date: string): string {

    if (!date) {
      return '';
    }

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    });
  }

  // ==========================================
  // GRADE CALCULATION
  // ==========================================

  private getGrade(percentage: number): string {

    if (percentage >= 90) return 'A+';

    if (percentage >= 80) return 'A';

    if (percentage >= 70) return 'B+';

    if (percentage >= 60) return 'B';

    if (percentage >= 50) return 'C';

    if (percentage >= 33) return 'D';

    return 'F';
  }

  // ==========================================
  // IMAGE FALLBACK
  // ==========================================

  onImageError(event: Event): void {

    const image = event.target as HTMLImageElement;

    image.onerror = null;

    image.src = 'assets/image/default-user.png';
  }

}
