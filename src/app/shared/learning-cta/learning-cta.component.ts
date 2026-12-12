import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-learning-cta',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './learning-cta.component.html',
  styleUrls: ['./learning-cta.component.css']
})
export class LearningCtaComponent {}
