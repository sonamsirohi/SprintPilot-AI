import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { AiAssistantService } from '../../services/ai-assistant';
import { Project } from '../../services/project';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    Sidebar
  ],
  templateUrl: './documents.html',
  styleUrl: './documents.css'
})
export class Documents {
  projects: any[] = [];
  projectId: number | null = null;
  documents: any[] = [];
  filteredDocuments: any[] = [];
  paginatedDocuments: any[] = [];
  searchText = '';
  selectedType = 'All Types';
  selectedStatus = 'All Status';
  sortBy = 'Newest';
  currentPage = 1;
  pageSize = 10;
  selectedDocument: any = null;
  documentContent = '';
  showDocumentViewer = false;
  loading = false;
  uploading = false;
  selectedFile: File | null = null;
  aiQueries = 0;

  constructor(
    private aiAssistantService: AiAssistantService,
    private projectService: Project,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this.projects = projects || [];
        const storedProjectId =
          sessionStorage.getItem('selectedProjectId');
        if (storedProjectId) {
          const parsedProjectId = Number(storedProjectId);
          const projectExists =
            this.projects.some(
              project =>
                Number(project.id) === parsedProjectId
            );
          if (projectExists) {
            this.projectId = parsedProjectId;
          }
        }
        if (this.projectId === null && this.projects.length > 0) {
          this.projectId = Number(this.projects[0].id);
          sessionStorage.setItem(
            'selectedProjectId',
            String(this.projectId)
          );
        }
        if (this.projectId !== null) {
          this.loadDocuments(this.projectId);
        } else {
          this.documents = [];
          this.filteredDocuments = [];
          this.paginatedDocuments = [];
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Unable to load projects:', error );
        this.projects = [];
        this.documents = [];
        this.filteredDocuments = [];
        this.paginatedDocuments = [];
        this.cdr.detectChanges();
      }
    });
  }

  loadDocuments(projectId: number): void {
    this.loading = true;
    this.aiAssistantService
      .getDocuments(projectId)
      .subscribe({
        next: (documents) => {
          this.documents = this.removeDuplicateDocuments(documents || []);
          this.loading = false;
          this.currentPage = 1;
          this.applyFilters();
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Unable to load documents:',error);
          this.documents = [];
          this.filteredDocuments = [];
          this.paginatedDocuments = [];
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  removeDuplicateDocuments(
    documents: any[]
  ): any[] {
    const uniqueDocuments: any[] = [];
    const seen = new Set<string>();
    for (const document of documents) {
      const key = String(document.filename || '').trim().toLowerCase();
      if (!key) {
        continue;
      }
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      uniqueDocuments.push(document);
    }
    return uniqueDocuments;
  }

  onProjectChange(): void {
    if (this.projectId === null) {
      return;
    }
    sessionStorage.setItem('selectedProjectId',String(this.projectId));
    this.currentPage = 1;
    this.loadDocuments(this.projectId);
  }

  uploadDocument(): void {
    if (this.projectId === null) {
      alert('Please select a project before uploading a document.');
      return;
    }
    const fileInput =
      document.getElementById(
        'documentFileInput'
      ) as HTMLInputElement | null;
    if (fileInput) {
      fileInput.click();
    }
  }

  onFileSelected(
    event: Event
  ): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }
    const file = input.files[0];
    const allowedExtensions = [
      '.pdf',
      '.docx',
      '.txt'
    ];
    const fileName = file.name.toLowerCase();
    const isAllowed = allowedExtensions.some(extension => fileName.endsWith(extension));
    if (!isAllowed) {
      alert('Only PDF, DOCX and TXT files are supported.');
      input.value = '';
      return;
    }
    this.selectedFile = file;
    this.uploadSelectedDocument();
    input.value = '';
  }

  uploadSelectedDocument(): void {
    if (
      !this.selectedFile || this.projectId === null
    ) {
      return;
    }
    this.uploading = true;
    const projectId = this.projectId;
    const file = this.selectedFile;
    this.aiAssistantService
      .uploadDocument(projectId,file)
      .subscribe({
        next: (response) => {
          console.log('Document uploaded:', response);
          this.selectedFile = null;
          this.uploading = false;
          this.loadDocuments(projectId);
        },
        error: (error) => {
          console.error('Document upload error:',error);
          this.uploading = false;
          this.selectedFile = null;
          const message = error?.error?.detail || 'Unable to upload document.';
          alert(message);
          this.cdr.detectChanges();
        }
      });
  }

  applyFilters(): void {
    let result = [...this.documents];
    const search = this.searchText.trim().toLowerCase();
    if (search) {
      result =
        result.filter(document => String(document.filename || '').toLowerCase().includes(search));
    }
    if (
      this.selectedType !== 'All Types'
    ) {
      result =
        result.filter(document => String(document.file_type || '').toUpperCase() === this.selectedType.toUpperCase());
    }
    if (
      this.selectedStatus !== 'All Status'
    ) {
      result = result.filter(document => String(document.status || '') === this.selectedStatus);
    }
    if (this.sortBy === 'Newest') {
      result.sort(
        (a, b) =>
          Number(b.id || 0) -
          Number(a.id || 0)
      );
    } else if (this.sortBy === 'Oldest') {
      result.sort(
        (a, b) =>
          Number(a.id || 0) -
          Number(b.id || 0)
      );
    } else if (this.sortBy === 'Name') {
      result.sort(
        (a, b) =>
          String(a.filename || '')
            .localeCompare(
              String(b.filename || '')
            )
      );
    }
    this.filteredDocuments = result;
    const totalPages = this.totalPages;
    if (
      this.currentPage > totalPages && totalPages > 0
    ) {
      this.currentPage = totalPages;
    }
    if (totalPages === 0) {
      this.currentPage = 1;
    }
    this.updatePaginatedDocuments();
  }

  updatePaginatedDocuments(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedDocuments = this.filteredDocuments.slice(startIndex,endIndex);
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  get totalPages(): number {
    return Math.ceil(
      this.filteredDocuments.length /
      this.pageSize
    );
  }

  get startItem(): number {
    if (
      this.filteredDocuments.length === 0
    ) {
      return 0;
    }
    return (
      (this.currentPage - 1) * this.pageSize) + 1;
  }

  get endItem(): number {
    return Math.min(this.currentPage * this.pageSize,this.filteredDocuments.length);
  }

  get pageNumbers(): (number | string)[] {
    const total = this.totalPages;
    const current = this.currentPage;
    if (total <= 7) {
      return Array.from(
        { length: total },
        (_, index) =>
          index + 1
      );
    }
    if (current <= 4) {
      return [
        1,
        2,
        3,
        4,
        '...',
        total
      ];
    }
    if (current >= total - 3) {
      return [
        1,
        '...',
        total - 3,
        total - 2,
        total - 1,
        total
      ];
    }

    return [
      1,
      '...',
      current - 1,
      current,
      current + 1,
      '...',
      total
    ];
  }

  goToPage(
    page: number
  ): void {
    if (
      page < 1 ||
      page > this.totalPages
    ) {
      return;
    }
    this.currentPage =
      page;
    this.updatePaginatedDocuments();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedDocuments();
    }
  }

  nextPage(): void {
    if (
      this.currentPage <
      this.totalPages
    ) {
      this.currentPage++;
      this.updatePaginatedDocuments();
    }
  }

  viewDocument(
    document: any
  ): void {
    if (this.projectId === null) {
      alert(
        'Please select a project first.'
      );
      return;
    }
    this.selectedDocument =
      document;
    this.documentContent =
      'Loading document...';
    this.showDocumentViewer =
      true;
    const projectId =
      this.projectId;
    this.aiAssistantService
      .viewDocument(
        projectId,
        Number(document.id)
      )
      .subscribe({
        next: (content) => {
          this.documentContent =
            content;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error(
            'Unable to load document:',
            error
          );
          this.documentContent =
            'Unable to open this document.';
          this.cdr.detectChanges();
        }
      });
  }

  closeDocumentViewer(): void {
    this.showDocumentViewer =
      false;
    this.selectedDocument =
      null;
    this.documentContent =
      '';
  }

  askAI(
    document: any
  ): void {
    if (this.projectId === null) {
      alert(
        'Please select a project first.'
      );
      return;
    }
    sessionStorage.setItem(
      'selectedProjectId',
      String(this.projectId)
    );
    sessionStorage.setItem(
      'selectedDocumentId',
      String(document.id)
    );
    sessionStorage.setItem(
      'selectedDocumentName',
      document.filename
    );
    this.showDocumentViewer =
      false;
    this.router.navigate([
      '/ai-assistant'
    ]);
  }

  openAiAssistant(): void {
    if (this.projectId === null) {
      alert(
        'Please select a project first.'
      );
      return;
    }
    sessionStorage.setItem(
      'selectedProjectId',
      String(this.projectId)
    );
    this.router.navigate([
      '/ai-assistant'
    ]);
  }

  askQuestions(): void {
    this.openAiAssistant();
  }

  summarizeDocuments(): void {
    if (this.projectId === null) {
      alert(
        'Please select a project first.'
      );
      return;
    }
    sessionStorage.setItem(
      'selectedProjectId',
      String(this.projectId)
    );

    sessionStorage.setItem(
      'aiAssistantPrompt',
      'Summarize the uploaded project documents.'
    );
    this.router.navigate([
      '/ai-assistant'
    ]);
  }

  semanticSearch(): void {
    if (this.projectId === null) {
      alert(
        'Please select a project first.'
      );
      return;
    }
    sessionStorage.setItem(
      'selectedProjectId',
      String(this.projectId)
    );

    sessionStorage.setItem(
      'aiAssistantPrompt',
      'Search the project documents for relevant information.'
    );
    this.router.navigate([
      '/ai-assistant'
    ]);
  }

  get totalDocuments(): number {
    return this.documents.length;
  }

  get readyDocuments(): number {
    return this.documents.filter(
      document =>
        document.status === 'Ready'
    ).length;
  }
  get processingDocuments(): number {
    return this.documents.filter(
      document =>
        document.status === 'Processing'
    ).length;
  }
}