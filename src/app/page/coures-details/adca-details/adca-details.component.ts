
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-adca-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './adca-details.component.html',
  styleUrls: ['./adca-details.component.css']
})
export class AdcaDetailsComponent {
 enquiryMessage = '';

  submitEnquiry(form: NgForm): void {
    this.enquiryMessage = '';

    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    // Connect your backend API here to save or send the enquiry.
    this.enquiryMessage =
      'Your details have been validated. Please connect the enquiry API to complete submission.';
  }

}
