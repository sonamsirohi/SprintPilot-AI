import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { Topbar } from '../topbar/topbar';

@Component({
  imports: [
    CommonModule,
    FormsModule,
    Sidebar, Topbar
  ],
  selector: 'app-help-support',
  styleUrl: './help-support.css',
  templateUrl: './help-support.html'
})
export class HelpSupport {
  searchTerm = '';
  selectedFaqIndex: number | null = null;
  faqs = [
    {
      question: 'How do I create a new project?',
      answer: 'Go to Projects from the sidebar and click the Create Project button.'
    },
    {
      question: 'How does the AI Assistant work?',
      answer: 'The AI Assistant helps you generate tasks, summarize information and answer questions about your project.'
    },
    {
      question: 'Can I upload project documents?',
      answer: 'Yes. You can upload project documents from the Documents section and use them with the AI Assistant.'
    },
    {
      question: 'How can I generate a project report?',
      answer: 'Open Reports from the sidebar and select Generate Report or use the AI Report Generator.'
    },
    {
      question: 'How can I generate tasks from requirements?',
      answer: 'Open Requirements, select a requirement and click Generate Tasks. SprintPilot AI will create actionable tasks automatically.'
    },
    {
      question: 'Can I use AI with project documents?',
      answer: 'Yes. Upload project documents from the Documents section and use the AI Assistant to ask questions about their content.'
    }
  ];

  constructor(
    private router: Router
  ) {}

  searchHelp(): void {
    const search = this.searchTerm
      .trim()
      .toLowerCase();
    if (!search) {
      return;
    }
    const matchingFaq = this.faqs.findIndex(
      faq =>
        faq.question.toLowerCase().includes(search) ||
        faq.answer.toLowerCase().includes(search)
    );
    if (matchingFaq !== -1) {
      this.selectedFaqIndex = matchingFaq;
      setTimeout(() => {
        const element =
          document.getElementById(
            `faq-${matchingFaq}`
          );
        element?.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }, 100);
    } else {
      alert('No help articles found for your search.');
    }
  }

  openFaq(index: number): void {
    if (
      this.selectedFaqIndex === index
    ) {
      this.selectedFaqIndex = null;
    } else {
      this.selectedFaqIndex = index;
    }
  }

  openGettingStarted(): void {
    alert('Getting Started: Create a project first, then add requirements, tasks and sprints.');
  }

  openProjects(): void {
    this.router.navigate([
      '/projects'
    ]);
  }

  openAiFeatures(): void {
    this.router.navigate([
      '/ai-assistant'
    ]);
  }

  openDocuments(): void {
    this.router.navigate([
      '/documents'
    ]);
  }

  viewAllFaqs(): void {
    this.selectedFaqIndex = null;
    setTimeout(() => {
      const element =
        document.getElementById(
          'faq-section'
        );
      element?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
     });
    }, 100);
  }
  contactSupport(): void {
    window.location.href = 'mailto:support@sprintpilot.ai?subject=SprintPilot AI Support Request';
  }

  openDocumentation(): void {
    alert('SprintPilot AI documentation will be available here.');
  }

  openVideoTutorials(): void {
    alert('Video tutorials will be available here.');
  }

  openAiAssistant(): void {
    this.router.navigate([
      '/ai-assistant'
    ]);
  }
}