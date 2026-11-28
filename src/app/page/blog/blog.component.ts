
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface BlogArticle {
  id: number;
  title: string;
  category: string;
  categoryLabel: string;
  description: string;
  content: string;
  readTime: number;
  level: string;
  icon: string;
  tag: string;
  featured?: boolean;
}

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './blog.component.html',
  styleUrls: ['./blog.component.css']
})
export class BlogComponent {
searchText = '';
  activeCategory = 'all';
  selectedArticle: BlogArticle | null = null;

  categories = [
    { label: 'All Articles', value: 'all' },
    { label: 'Tally & Accounting', value: 'accounting' },
    { label: 'ADCA & DCA', value: 'courses' },
    { label: 'MS Office', value: 'office' },
    { label: 'Web Development', value: 'development' },
    { label: 'Career Tips', value: 'career' }
  ];

  articles: BlogArticle[] = [
    {
      id: 1,
      title: 'How to Start Learning Tally Prime for Beginners',
      category: 'accounting',
      categoryLabel: 'TALLY & ACCOUNTING',
      description: 'Learn accounting fundamentals, company creation, ledger management, vouchers and GST concepts.',
      content: `Start by understanding debit, credit, assets, liabilities, income and expenses. Next, practise creating a company, groups, ledgers and vouchers in Tally Prime. Learn purchase and sales entries, inventory basics, GST concepts and reports. Practise with sample data and verify current GST procedures with official guidance.`,
      readTime: 6,
      level: 'Beginner guide',
      icon: 'bi-calculator',
      tag: 'TALLY PRIME',
      featured: true
    },
    {
      id: 2,
      title: 'What Is ADCA? Course, Subjects and Career Options',
      category: 'courses',
      categoryLabel: 'ADCA & DCA',
      description: 'Understand the ADCA course, common subjects, practical skills and possible career paths.',
      content: `ADCA commonly stands for Advanced Diploma in Computer Applications. Subjects may include computer fundamentals, operating systems, word processing, spreadsheets, presentations, databases, accounting software and basic web design. Check the syllabus, duration, practical hours, fees and certificate recognition before enrolling.`,
      readTime: 5,
      level: 'Beginner',
      icon: 'bi-mortarboard',
      tag: 'ADCA'
    },
    {
      id: 3,
      title: 'Tally Prime vs Manual Accounting: What Should You Learn?',
      category: 'accounting',
      categoryLabel: 'TALLY & ACCOUNTING',
      description: 'Explore how accounting software organises transactions, ledgers and financial reports.',
      content: `Manual accounting teaches bookkeeping foundations, while Tally Prime helps record transactions and generate reports efficiently. Learn debit and credit first, then practise company setup, ledger creation, payment, receipt, sales and purchase vouchers.`,
      readTime: 4,
      level: 'Beginner',
      icon: 'bi-receipt-cutoff',
      tag: 'ACCOUNTING'
    },
    {
      id: 4,
      title: '10 Essential MS Excel Skills Every Student Should Know',
      category: 'office',
      categoryLabel: 'MS OFFICE',
      description: 'Learn formulas, formatting, sorting, filtering, charts and spreadsheet skills for office work.',
      content: `Start with cells, rows, columns and number formatting. Practise SUM, AVERAGE, MIN, MAX, IF and COUNTIF. Then learn sorting, filtering, tables, charts, data validation and lookup formulas. Build an attendance sheet, monthly expense tracker and sales report.`,
      readTime: 5,
      level: 'Practical',
      icon: 'bi-file-earmark-excel',
      tag: 'MS EXCEL'
    },
    {
      id: 5,
      title: 'HTML, CSS and JavaScript: A Beginner’s Roadmap',
      category: 'development',
      categoryLabel: 'WEB DEVELOPMENT',
      description: 'Discover the learning order for building your first responsive website.',
      content: `Begin with HTML to structure a page, then learn CSS for layout, colours, typography and responsive design. Practise Bootstrap grids and reusable components. Learn JavaScript variables, functions, conditions, arrays and DOM events. Build a personal profile, institute landing page and contact form.`,
      readTime: 6,
      level: 'Beginner',
      icon: 'bi-code-slash',
      tag: 'WEB DESIGN'
    },
    {
      id: 6,
      title: 'DCA Course Guide: Subjects, Skills and Learning Benefits',
      category: 'courses',
      categoryLabel: 'ADCA & DCA',
      description: 'Learn what a Diploma in Computer Applications may cover.',
      content: `DCA commonly means Diploma in Computer Applications. It may cover computer basics, operating systems, typing, office applications, internet skills and introductory databases or programming. Compare course outlines, schedules, lab access, assessments and certification details before enrolling.`,
      readTime: 4,
      level: 'Course guide',
      icon: 'bi-pc-display-horizontal',
      tag: 'DCA'
    },
    {
      id: 7,
      title: 'How to Build a Computer Skills Portfolio as a Student',
      category: 'career',
      categoryLabel: 'CAREER GUIDANCE',
      description: 'Use practical projects, certificates and a clear resume to demonstrate your computer skills.',
      content: `Choose two or three projects related to your course. Examples include Excel reports, sample accounting records, a responsive website or a graphic design collection. Explain your role and the tools used. Keep personal information private and include a concise resume. Practical skills and employer requirements also matter.`,
      readTime: 5,
      level: 'Career tips',
      icon: 'bi-briefcase',
      tag: 'CAREER TIPS'
    },
    {
      id: 8,
      title: 'MS Word Basics: Create Professional Documents',
      category: 'office',
      categoryLabel: 'MS OFFICE',
      description: 'Practise page formatting, tables, headers, footers and document layouts.',
      content: `Learn text formatting, paragraph alignment, page margins, lists, tables, headers and footers. Use heading styles and practise page numbering and PDF export. Create sample letters, resumes, reports and notices. Proofread the final document and use consistent spacing and formatting.`,
      readTime: 4,
      level: 'Practical',
      icon: 'bi-file-earmark-word',
      tag: 'MS WORD'
    },
    {
      id: 9,
      title: 'Graphic Design Basics: Start Creating Digital Designs',
      category: 'development',
      categoryLabel: 'DIGITAL SKILLS',
      description: 'Understand typography, colours, alignment and the principles behind clear visuals.',
      content: `Begin with visual hierarchy, alignment, contrast, spacing and colour theory. Practise using a design tool, then create a poster, social media graphic and simple brochure. Use properly licensed images and fonts, keep text readable and export files in the correct format.`,
      readTime: 5,
      level: 'Creative skills',
      icon: 'bi-palette',
      tag: 'DESIGN'
    }
  ];

  get filteredArticles(): BlogArticle[] {
    const query = this.searchText.trim().toLowerCase();

    return this.articles.filter(article => {
      const matchesCategory =
        this.activeCategory === 'all' ||
        article.category === this.activeCategory;

      const searchableText = [
        article.title,
        article.description,
        article.categoryLabel,
        article.category,
        article.content,
        article.tag,
        article.level
      ].join(' ').toLowerCase();

      const matchesSearch =
        query.length === 0 || searchableText.includes(query);

      return matchesCategory && matchesSearch;
    });
  }

  get featuredArticle(): BlogArticle | undefined {
    return this.filteredArticles.find(article => article.featured);
  }

  get regularArticles(): BlogArticle[] {
    return this.filteredArticles.filter(article => !article.featured);
  }

  get articleCount(): number {
    return this.filteredArticles.length;
  }

  selectCategory(category: string): void {
    this.activeCategory = category;
  }

  openArticle(article: BlogArticle): void {
    this.selectedArticle = article;
  }

  closeArticle(): void {
    this.selectedArticle = null;
  }

  resetFilters(): void {
    this.searchText = '';
    this.activeCategory = 'all';
  }
}