import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CertificateComponent } from './certificate.component';
import { ApiService } from 'src/app/services/api-services';

describe('CertificateComponent', () => {
  let component: CertificateComponent;
  let fixture: ComponentFixture<CertificateComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CertificateComponent],
      providers: [
        { provide: ApiService, useValue: { get: () => of([]) } }
      ]
    });
    fixture = TestBed.createComponent(CertificateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should only search by certificate ID or registration number', () => {
    component.certificates = [{
      id: 'CERT-001',
      registrationNo: 'REG-001',
      studentName: 'Alex Student',
      course: 'ADCA',
      issueDate: '2025-01-01',
      status: 'Verified',
      image: ''
    }];

    expect(component.hasActiveSearch).toBeFalse();
    expect(component.filteredCertificates).toEqual([]);

    component.searchText = 'CERT-001';
    expect(component.hasActiveSearch).toBeTrue();
    expect(component.filteredCertificates.map(certificate => certificate.id))
      .toEqual(['CERT-001']);

    component.searchText = 'REG-001';
    expect(component.filteredCertificates.map(certificate => certificate.id))
      .toEqual(['CERT-001']);

    component.searchText = 'Alex Student';
    expect(component.filteredCertificates).toEqual([]);

    component.searchText = 'ADCA';
    expect(component.filteredCertificates).toEqual([]);

    component.searchText = 'Verified';
    expect(component.filteredCertificates).toEqual([]);
  });

  it('should reject downloads for certificates that are not verified', async () => {
    await component.downloadCertificate({
      id: 'CERT-001',
      studentName: 'Alex Student',
      course: 'ADCA',
      issueDate: '2025-01-01',
      status: 'Pending',
      image: ''
    });

    expect(component.errorMessage)
      .toBe('Certificate must be verified before it can be downloaded.');
  });
});
