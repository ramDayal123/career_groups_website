
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';


@Component({
  selector: 'app-create-new-branch',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './create-new-branch.component.html',
  styleUrls: ['./create-new-branch.component.css']
})
export class CreateNewBranchComponent {
submitted = false;
  successMessage = '';

  states = [
    { code: 'AN', name: 'Andaman and Nicobar Islands' },
    { code: 'AP', name: 'Andhra Pradesh' },
    { code: 'AR', name: 'Arunachal Pradesh' },
    { code: 'AS', name: 'Assam' },
    { code: 'BR', name: 'Bihar' },
    { code: 'CH', name: 'Chandigarh' },
    { code: 'CG', name: 'Chhattisgarh' },
    { code: 'DN', name: 'Dadra and Nagar Haveli' },
    { code: 'DD', name: 'Daman and Diu' },
    { code: 'DL', name: 'Delhi' },
    { code: 'GA', name: 'Goa' },
    { code: 'GJ', name: 'Gujarat' },
    { code: 'HR', name: 'Haryana' },
    { code: 'HP', name: 'Himachal Pradesh' },
    { code: 'JK', name: 'Jammu and Kashmir' },
    { code: 'JH', name: 'Jharkhand' },
    { code: 'KA', name: 'Karnataka' },
    { code: 'KL', name: 'Kerala' },
    { code: 'LD', name: 'Lakshadweep' },
    { code: 'MP', name: 'Madhya Pradesh' },
    { code: 'MH', name: 'Maharashtra' },
    { code: 'MN', name: 'Manipur' },
    { code: 'ML', name: 'Meghalaya' },
    { code: 'MZ', name: 'Mizoram' },
    { code: 'NL', name: 'Nagaland' },
    { code: 'OD', name: 'Odisha' },
    { code: 'PY', name: 'Puducherry' },
    { code: 'PB', name: 'Punjab' },
    { code: 'RJ', name: 'Rajasthan' },
    { code: 'SK', name: 'Sikkim' },
    { code: 'TN', name: 'Tamil Nadu' },
    { code: 'TR', name: 'Tripura' },
    { code: 'UP', name: 'Uttar Pradesh' },
    { code: 'UK', name: 'Uttarakhand' },
    { code: 'WB', name: 'West Bengal' },
    { code: 'LA', name: 'Ladakh' },
    { code: 'TS', name: 'Telangana' }
  ];

  // Sample districts. Add the complete verified list before production.
  districtMap: Record<string, string[]> = {
    RJ: [
      'Ajmer', 'Alwar', 'Banswara', 'Baran', 'Barmer',
      'Bharatpur', 'Bhilwara', 'Bikaner', 'Bundi',
      'Chittorgarh', 'Churu', 'Dausa', 'Dholpur',
      'Dungarpur', 'Jaipur', 'Jaisalmer', 'Jalore',
      'Jhalawar', 'Jhunjhunu', 'Jodhpur', 'Karauli',
      'Kota', 'Nagaur', 'Pali', 'Pratapgarh',
      'Rajsamand', 'Sawai Madhopur', 'Sikar',
      'Sirohi', 'Sri Ganganagar', 'Tonk', 'Udaipur'
    ],
    UP: [
      'Agra', 'Aligarh', 'Ayodhya', 'Azamgarh', 'Bareilly',
      'Gautam Buddha Nagar', 'Ghaziabad', 'Gorakhpur',
      'Jhansi', 'Kanpur Nagar', 'Lucknow', 'Mathura',
      'Meerut', 'Mirzapur', 'Moradabad', 'Prayagraj',
      'Saharanpur', 'Sitapur', 'Varanasi'
    ],
    MP: [
      'Bhopal', 'Chhindwara', 'Dewas', 'Gwalior',
      'Indore', 'Jabalpur', 'Rewa', 'Sagar',
      'Satna', 'Ujjain'
    ],
    BR: [
      'Araria', 'Begusarai', 'Bhagalpur', 'Darbhanga',
      'Gaya', 'Muzaffarpur', 'Nalanda', 'Patna',
      'Purnia', 'Saran'
    ],
    DL: [
      'Central Delhi', 'East Delhi', 'New Delhi',
      'North Delhi', 'North East Delhi', 'North West Delhi',
      'Shahdara', 'South Delhi', 'South East Delhi',
      'South West Delhi', 'West Delhi'
    ],
    HR: [
      'Ambala', 'Faridabad', 'Gurugram', 'Hisar',
      'Karnal', 'Panipat', 'Rohtak', 'Sonipat'
    ],
    GJ: [
      'Ahmedabad', 'Anand', 'Bhavnagar', 'Gandhinagar',
      'Jamnagar', 'Kutch', 'Rajkot', 'Surat', 'Vadodara'
    ],
    MH: [
      'Ahilyanagar', 'Chhatrapati Sambhajinagar',
      'Kolhapur', 'Mumbai City', 'Mumbai Suburban',
      'Nagpur', 'Nashik', 'Pune', 'Thane'
    ],
    PB: [
      'Amritsar', 'Bathinda', 'Gurdaspur', 'Jalandhar',
      'Ludhiana', 'Patiala', 'SAS Nagar'
    ],
    UK: [
      'Almora', 'Dehradun', 'Haridwar', 'Nainital',
      'Pauri Garhwal', 'Tehri Garhwal', 'Udham Singh Nagar'
    ]
  };

  districtOptions: string[] = [];

  branchForm = this.fb.group({
    applicantName: [
      '',
      [Validators.required, Validators.minLength(3),
       Validators.maxLength(100)]
    ],
    fatherName: [
      '',
      [Validators.required, Validators.minLength(3),
       Validators.maxLength(100)]
    ],
    gender: ['', Validators.required],
    instituteName: [
      '',
      [Validators.required, Validators.maxLength(150)]
    ],

    email: ['', [Validators.required, Validators.email]],
    mobile: ['', [
      Validators.required,
      Validators.pattern(/^[6-9]\d{9}$/)
    ]],
    aadhaar: ['', [
      Validators.required,
      Validators.pattern(/^\d{12}$/)
    ]],
    whatsapp: ['', [
      Validators.required,
      Validators.pattern(/^[6-9]\d{9}$/)
    ]],

    state: ['', Validators.required],
    district: ['', Validators.required],
    town: ['', [Validators.required, Validators.maxLength(100)]],
    pincode: ['', [
      Validators.required,
      Validators.pattern(/^\d{6}$/)
    ]],

    declaration: [false, Validators.requiredTrue]
  });

  constructor(private fb: FormBuilder) {}

  get f() {
    return this.branchForm.controls;
  }

  onStateChange(): void {
    const stateCode = this.f.state.value || '';

    this.districtOptions = this.districtMap[stateCode] || [];

    this.f.district.setValue('');
    this.f.district.markAsUntouched();
  }

  submitForm(): void {
    this.submitted = true;
    this.successMessage = '';

    if (this.branchForm.invalid) {
      this.branchForm.markAllAsTouched();
      return;
    }

    // Front-end validation only.
    // Send the form to your secure backend API here.
    console.log('Registration form is valid.');

    this.successMessage =
      'Your form has been validated successfully. Connect the registration API to submit your application.';

    // Do not log or store the applicant's Aadhaar number.
  }

  resetForm(): void {
    this.branchForm.reset({
      applicantName: '',
      fatherName: '',
      gender: '',
      instituteName: '',
      email: '',
      mobile: '',
      aadhaar: '',
      whatsapp: '',
      state: '',
      district: '',
      town: '',
      pincode: '',
      declaration: false
    });

    this.districtOptions = [];
    this.submitted = false;
    this.successMessage = '';
  }
}
