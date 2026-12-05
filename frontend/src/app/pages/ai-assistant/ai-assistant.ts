import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AiAssistantService } from '../../services/ai-assistant';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { Project } from '../../services/project';
import { RouterLink } from '@angular/router';
import { Topbar } from '../topbar/topbar';

@Component({
  selector: 'app-ai-assistant',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    Sidebar, RouterLink, Topbar
  ],
  templateUrl: './ai-assistant.html',
  styleUrl: './ai-assistant.css'
})
export class AiAssistant {
  message: string = '';
  projectId: number | null = null;
  projects: any[] = [];
  showProjectSelector: boolean = false;
  currentProject: any = null;
  loading: boolean = false;
  activeDocumentId: number | null = null;
  selectedFile: File | null = null;

  suggestions: string[] = [
    'What tasks are pending in the current sprint?',
    'Create a sprint plan for my project',
    'Summarize the project status',
    'What are the current project risks?'
  ];

  messages: {
    role: 'user' | 'assistant';
    content: string;
    fileName?: string;
  }[] = [];

  constructor(
    private aiAssistantService: AiAssistantService,
    private projectService: Project,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (response: any[]) => {
        console.log('PROJECTS RESPONSE:', response);
        this.projects = response;
        if (this.projects.length > 0) {
          const savedProjectId = sessionStorage.getItem('selectedProjectId');
          if (savedProjectId) {
            const savedProject = this.projects.find(project => Number(project.id) === Number(savedProjectId));
            if (savedProject) {
              this.projectId = savedProject.id;
              this.currentProject = savedProject;
              this.cdr.detectChanges();
              return;
            }
          }
          this.projectId = this.projects[0].id;
          this.currentProject = this.projects[0];
          sessionStorage.setItem(
            'selectedProjectId',
            String(this.projectId)
          );
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Unable to load projects:', error);
        this.cdr.detectChanges();
      }
    });
  }

  openDocumentChat(): void {
    const input = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement | null;
    if (input) {
      input.click();
    }
  }

  onProjectChange(): void {
    if (!this.projectId) {
      return;
    }
    this.currentProject = this.projects.find(project => Number(project.id) === Number(this.projectId));
    sessionStorage.setItem(
      'selectedProjectId',
      String(this.projectId)
    );
    this.showProjectSelector = false;
    this.messages = [];
    console.log('Selected project:', this.currentProject);
    this.cdr.detectChanges();
  }

  sendMessage(): void {
    const message = this.message.trim();
    if (!message) {
      return;
    }
    if (!this.projectId) {
      alert('Please select a project first.');
      return;
    }
    const fileToSend = this.selectedFile;
    if (fileToSend) {
      const allowedTypes = [
        '.pdf',
        '.docx',
        '.txt'
      ];
      const fileName = fileToSend.name.toLowerCase();
      const isSupported = allowedTypes.some(extension => fileName.endsWith(extension));
      // Unsupported file
      if (!isSupported) {
        this.messages.push({
          role: 'user',
          content: message,
          fileName: fileToSend.name
        });
        this.messages.push({
          role: 'assistant',
          content: 'Unsupported file format. Please attach a PDF, DOCX, or TXT file.'
        });
        this.message = '';
        this.selectedFile = null;
        this.cdr.detectChanges();
        return;
      }
    }

    this.messages.push({
      role: 'user',
      content: message,
      fileName: fileToSend?.name
    });
    this.message = '';
    this.loading = true;
    this.cdr.detectChanges();
    if (fileToSend) {
      this.aiAssistantService
        .uploadDocument(
          this.projectId,
          fileToSend
        )
        .subscribe({
          next: (
            uploadResponse: any
          ) => {
            console.log('DOCUMENT UPLOADED:', uploadResponse);
            // Remember the document
            this.activeDocumentId = uploadResponse.document_id;
            console.log('ACTIVE DOCUMENT ID:', this.activeDocumentId);
            // Ask question about document
            this.askActiveDocument(
              message
            );
          },
          error: (
            error
          ) => {
            console.error('DOCUMENT UPLOAD ERROR:', error);
            this.loading = false;
            this.messages.push({
              role: 'assistant',
              content: error?.error?.detail || 'Unable to upload the document.'
            });
            this.selectedFile = null;
            this.cdr.detectChanges();
          }
        });
      return;
    }
    if (
      this.activeDocumentId
    ) {
      console.log('ASKING ACTIVE DOCUMENT:', this.activeDocumentId);
      this.askActiveDocument(message);
      return;
    }

    this.aiAssistantService
      .sendMessage(
        this.projectId,
        message
      )
      .subscribe({
        next: (
          response: any
        ) => {
          console.log('AI RESPONSE:', response);
          this.loading = false;
          this.messages.push({
            role: 'assistant',
            content: response?.answer || response?.message || 'I could not generate a response.'
          });
          this.cdr.detectChanges();
        },
        error: (
          error
        ) => {
          console.error('AI ASSISTANT ERROR:', error);
          this.loading = false;
          this.messages.push({
            role: 'assistant',
            content: error?.error?.detail || error?.message || 'Unable to get a response from AI.'
          });
          this.cdr.detectChanges();
        }
      });
  }
  askActiveDocument(
    message: string
  ): void {
    if (!this.projectId) {
      this.loading = false;
      return;
    }
    if (!this.activeDocumentId) {
      this.loading = false;
      this.messages.push({
        role: 'assistant',
        content: 'No active document is available.'
      });
      this.cdr.detectChanges();
      return;
    }
    console.log('ASKING DOCUMENT:', this.activeDocumentId);
    this.aiAssistantService
      .askDocument(
        this.projectId,
        this.activeDocumentId,
        message
      )
      .subscribe({
        next: (
          response: any
        ) => {
          console.log('DOCUMENT ANSWER:', response);
          this.loading = false;
          this.messages.push({
            role: 'assistant',
            content: response?.answer || 'I could not generate an answer.'
          });
          this.selectedFile = null;
          this.cdr.detectChanges();
        },
        error: (
          error
        ) => {
          console.error('DOCUMENT QUESTION ERROR:', error);
          this.loading = false;
          this.messages.push({
            role: 'assistant',
            content: error?.error?.detail || error?.message || 'Unable to get an answer from the document.'
          });
          this.selectedFile = null;
          this.cdr.detectChanges();
        }
      });
  }

  useSuggestion(
    suggestion: string
  ): void {
    this.message = suggestion;
    this.sendMessage();
  }

  onFileSelected(
    event: Event
  ): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      console.log('Selected file:', this.selectedFile.name);
    }
  }

  removeSelectedFile(): void {
    this.selectedFile = null;
  }

  newChat(): void {
    this.messages = [];
    this.message = '';
    this.selectedFile = null;
    this.activeDocumentId = null;
    this.loading = false;
    this.cdr.detectChanges();
  }
}