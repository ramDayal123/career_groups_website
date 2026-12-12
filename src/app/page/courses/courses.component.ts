import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LearningCtaComponent } from '../../shared/learning-cta/learning-cta.component';

interface Course {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  tag: string;
  duration: string;
  level: string;
  icon: string;
  color: string;
  keywords: string;
}


@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LearningCtaComponent],
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.css']
})
export class CoursesComponent {
searchText = '';
  activeCategory = 'all';

  categories = [
    { label: 'All Courses', value: 'all' },
    { label: 'Diploma', value: 'diploma' },
    { label: 'Accounting', value: 'accounting' },
    { label: 'Office Skills', value: 'office' },
    { label: 'Designing', value: 'design' },
    { label: 'Technology', value: 'technology' }
  ];

  courses: Course[] = [
    {
      id: 1,
      title: 'ADCA',
      subtitle: 'Advanced Diploma in Computer Applications',
      description: 'Learn computer fundamentals, office tools, accounting, designing and application skills.',
      category: 'diploma',
      tag: 'POPULAR DIPLOMA',
      duration: '12 Months*',
      level: 'Intermediate',
      icon: 'bi-award',
      color: 'purple',
      keywords: 'adca advanced diploma computer application'
    },
    {
      id: 2,
      title: 'DCA',
      subtitle: 'Diploma in Computer Applications',
      description: 'Learn computer basics, MS Office, internet, file management and essential applications.',
      category: 'diploma',
      tag: 'DIPLOMA',
      duration: '6 Months*',
      level: 'Beginner',
      icon: 'bi-pc-display-horizontal',
      color: 'blue',
      keywords: 'dca diploma computer applications'
    },
    {
      id: 3,
      title: 'ADC',
      subtitle: 'Advanced Computer Course',
      description: 'Develop practical computer skills according to your institute-approved syllabus.',
      category: 'diploma',
      tag: 'DIPLOMA',
      duration: 'As per syllabus',
      level: 'Practical',
      icon: 'bi-journal-bookmark',
      color: 'orange',
      keywords: 'adc advanced computer course'
    },
    {
      id: 4,
      title: 'Tally Prime with GST',
      subtitle: 'Computerized Accounting',
      description: 'Practice ledger entries, vouchers, GST invoices, inventory and financial reports.',
      category: 'accounting',
      tag: 'ACCOUNTING',
      duration: '3 Months*',
      level: 'Accounts Skills',
      icon: 'bi-calculator',
      color: 'green',
      keywords: 'tally tally prime gst accounting billing inventory'
    },
    {
      id: 5,
      title: 'CCC',
      subtitle: 'Course on Computer Concepts',
      description: 'Prepare for basic computer knowledge, office applications and digital literacy.',
      category: 'office',
      tag: 'CERTIFICATE',
      duration: 'Varies by preparation',
      level: 'Basic Level',
      icon: 'bi-patch-check',
      color: 'pink',
      keywords: 'ccc course computer concepts certificate'
    },
    {
      id: 6,
      title: 'Basic Computer',
      subtitle: 'Computer Fundamentals',
      description: 'Learn computer parts, Windows, files, internet, email and everyday computer use.',
      category: 'office',
      tag: 'BEGINNER',
      duration: '2–3 Months*',
      level: 'Beginners',
      icon: 'bi-keyboard',
      color: 'blue',
      keywords: 'basic computer fundamentals beginner windows internet email'
    },
    {
      id: 7,
      title: 'MS Office',
      subtitle: 'Word, Excel & PowerPoint',
      description: 'Create documents, spreadsheets, formulas, presentations and office reports.',
      category: 'office',
      tag: 'OFFICE SKILLS',
      duration: '2–3 Months*',
      level: 'Office Work',
      icon: 'bi-file-earmark-spreadsheet',
      color: 'orange',
      keywords: 'ms office word excel powerpoint'
    },
    {
      id: 8,
      title: 'Advanced Excel',
      subtitle: 'Excel for Reports & Data',
      description: 'Practice formulas, lookup functions, PivotTables, charts and data reports.',
      category: 'office',
      tag: 'OFFICE SKILLS',
      duration: '2 Months*',
      level: 'Reporting',
      icon: 'bi-bar-chart-line',
      color: 'green',
      keywords: 'advanced excel formulas pivot tables dashboard reports'
    },
    {
      id: 9,
      title: 'DTP',
      subtitle: 'Desktop Publishing',
      description: 'Learn page layout, print design, posters, brochures and publishing workflows.',
      category: 'design',
      tag: 'DESIGNING',
      duration: '3–6 Months*',
      level: 'Creative',
      icon: 'bi-easel',
      color: 'pink',
      keywords: 'dtp desktop publishing photoshop coreldraw'
    },
    {
      id: 10,
      title: 'Graphic Design',
      subtitle: 'Creative Design Skills',
      description: 'Practice image editing, typography, social media creatives and poster design.',
      category: 'design',
      tag: 'DESIGNING',
      duration: '3–6 Months*',
      level: 'Creative Work',
      icon: 'bi-brush',
      color: 'purple',
      keywords: 'graphic design photoshop coreldraw image editing'
    },
    {
      id: 11,
      title: 'Web Design',
      subtitle: 'HTML, CSS, Bootstrap & JavaScript',
      description: 'Build responsive websites, landing pages and modern website layouts.',
      category: 'technology',
      tag: 'TECHNOLOGY',
      duration: '3–6 Months*',
      level: 'Project-based',
      icon: 'bi-code-slash',
      color: 'blue',
      keywords: 'web design html css bootstrap javascript website'
    },
    {
      id: 12,
      title: 'Programming',
      subtitle: 'C, C++ & Python Basics',
      description: 'Learn programming logic, variables, conditions, loops and practical coding.',
      category: 'technology',
      tag: 'TECHNOLOGY',
      duration: '3–6 Months*',
      level: 'Coding Skills',
      icon: 'bi-terminal',
      color: 'orange',
      keywords: 'programming c c++ python coding software development'
    }
  ];

  get filteredCourses(): Course[] {
    const query = this.searchText.trim().toLowerCase();

    return this.courses.filter(course => {
      const matchesCategory =
        this.activeCategory === 'all' ||
        course.category === this.activeCategory;

      const searchableText = [
        course.title,
        course.subtitle,
        course.description,
        course.category,
        course.tag,
        course.keywords
      ].join(' ').toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      return matchesCategory && matchesSearch;
    });
  }

  selectCategory(category: string): void {
    this.activeCategory = category;
  }

  clearFilters(): void {
    this.activeCategory = 'all';
    this.searchText = '';
  }
}