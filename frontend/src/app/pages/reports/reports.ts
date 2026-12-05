import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { ReportService } from '../../services/report';
import { Topbar } from '../topbar/topbar';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    Sidebar, Topbar
  ],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class Reports implements OnInit {
  projects: any[] = [];
  selectedProjectId: number | null = null;
  reports: any[] = [];
  filteredReports: any[] = [];
  paginatedReports: any[] = [];
  searchTerm = '';
  selectedFilter = 'All';
  currentPage = 1;
  pageSize = 5;
  showGenerateModal = false;
  showUploadModal = false;
  showViewModal = false;
  selectedReport: any = null;
  selectedReportType = 'Project';
  selectedFormat = 'pdf';
  uploadReportType = 'Project';
  selectedFile: File | null = null;
  generatingReport = false;
  uploadingReport = false;

  reportTypes = [
    {
      value: 'Project',
      label: 'Project Status Report',
      formats: ['pdf', 'excel']
    },
    {
      value: 'Sprint',
      label: 'Sprint Performance Report',
      formats: ['pdf', 'excel']
    },
    {
      value: 'Team',
      label: 'Team Productivity Report',
      formats: ['pdf', 'excel']
    },
    {
      value: 'Tasks',
      label: 'Task Analytics Report',
      formats: ['pdf', 'excel']
    },
    {
      value: 'Executive',
      label: 'Executive Summary',
      formats: ['pdf', 'ppt']
    }
  ];

  constructor(
    private reportService: ReportService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadProjects();
    this.loadReports();
  }

  loadProjects(): void {
    this.reportService.getProjects().subscribe({
      next: (projects) => {
        console.log('ALL PROJECTS:', projects);
        this.projects = projects || [];
        // Do not automatically select the first project.
        this.selectedProjectId = null;
      },
      error: (error) => {
        console.error(
          'Unable to load projects:',
          error
        );
        alert('Unable to load projects.');
      }
    });
  }

  getProjectName(projectId: number): string {
    const project = this.projects.find(
      item =>
        Number(item.id) === Number(projectId)
    );
    return project?.name || 'Unknown Project';
  }

  loadReports(): void {
    console.log('Loading reports on page open...');
    this.reportService.getReports().subscribe({
      next: (response: any) => {
        console.log('Reports API response:', response);
        const reports = Array.isArray(response)
          ? response
          : response?.reports || [];
        this.reports = reports.map((report: any) => ({
          id: report.id,
          project_id: report.project_id,
          name: report.name,
          report_type:
            report.report_type ||
            report.type ||
            'Unknown',
          type:
            report.report_type ||
            report.type ||
            'Unknown',
          format:
            report.format ||
            'pdf',
          source:
            report.source ||
            'Manual',
          status:
            report.status ||
            'Ready',
          created_by:
            report.created_by ||
            report.createdBy ||
            'Unknown',
          createdBy:
            report.created_by ||
            report.createdBy ||
            'Unknown',
          created_at:
            report.created_at ||
            report.date ||
            null,
          date:
            report.created_at ||
            report.date ||
            null,
          ai_summary:
            report.ai_summary ||
            null
        }));
        console.log(
          'Reports loaded:',
          this.reports
        );
        this.currentPage = 1;
        this.applyFilters();
        console.log(
          'Filtered reports:',
          this.filteredReports
        );
        console.log(
          'Paginated reports:',
          this.paginatedReports
        );
        // Force Angular to update the UI
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(
          'Reports loading error:',
          error
        );
        this.reports = [];
        this.filteredReports = [];
        this.paginatedReports = [];
        this.cdr.detectChanges();
        alert(
          error?.error?.detail ||
          'Unable to load reports.'
        );
      }
    });
  }

  onSearch(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  applyFilters(): void {
    console.log(
      'APPLY FILTERS - REPORTS:',
      this.reports
    );
    let result = [...this.reports];
    if (this.searchTerm.trim()) {
      const search =
        this.searchTerm.trim().toLowerCase();
      result = result.filter(
        report =>
          report.name?.toLowerCase().includes(search) ||
          report.type?.toLowerCase().includes(search) ||
          report.format?.toLowerCase().includes(search) ||
          report.source?.toLowerCase().includes(search) ||
          report.createdBy?.toLowerCase().includes(search) ||
          this.getProjectName(
            report.project_id
          ).toLowerCase().includes(search)
      );
    }
    if (this.selectedFilter !== 'All') {
      result = result.filter(
        report =>
          report.type === this.selectedFilter
      );
    }
    this.filteredReports = result;
    if (
      this.currentPage > this.totalPages &&
      this.totalPages > 0
    ) {
      this.currentPage = this.totalPages;
    }
    if (this.totalPages === 0) {
      this.currentPage = 1;
    }
    this.updatePagination();
    console.log(
      'FILTERED:',
      this.filteredReports
    );
    console.log(
      'PAGINATED:',
      this.paginatedReports
    );
  }

  updatePagination(): void {
    const start =
      (this.currentPage - 1) *
      this.pageSize;
    const end =
      start + this.pageSize;
    this.paginatedReports =
      this.filteredReports.slice(
        start,
        end
      );
  }

  get totalPages(): number {
    return Math.ceil(
      this.filteredReports.length /
      this.pageSize
    );
  }

  get pageNumbers(): (number | string)[] {
    const total =
      this.totalPages;
    const current =
      this.currentPage;
    if (total === 0) {
      return [];
    }
    if (total <= 7) {
      return Array.from(
        {
          length: total
        },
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

  goToPage(page: number): void {
    if (
      page < 1 || page > this.totalPages
    ) {
      return;
    }
    this.currentPage = page;
    this.updatePagination();
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  nextPage(): void {
    if ( this.currentPage < this.totalPages ) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  openGenerateModal(): void {
    this.showGenerateModal = true;
    this.generatingReport = false;
    this.selectedProjectId = null;
    this.selectedReportType = 'Project';
    this.selectedFormat = 'pdf';
    this.updateAvailableFormats();
  }

  closeGenerateModal(): void {
    if (this.generatingReport) {
      return;
    }
    this.showGenerateModal = false;
  }

  get currentReportType(): any {
    return this.reportTypes.find(type => type.value === this.selectedReportType);
  }

  get availableFormats(): string[] {
    return (
      this.currentReportType?.formats || []
    );
  }

  updateAvailableFormats(): void {
    const formats = this.availableFormats;
    if (
      formats.length > 0 &&
      !formats.includes(this.selectedFormat)
    ) {
      this.selectedFormat = formats[0];
    }
  }

  onReportTypeChange(): void {
    this.updateAvailableFormats();
  }

  generateReport(): void {
    if (
      this.selectedProjectId === null
    ) {
      alert('Please select a project.');
      return;
    }
    if (!this.selectedReportType) {
      alert('Please select a report type.');
      return;
    }
    if (!this.selectedFormat) {
      alert('Please select a format.');
      return;
    }
    this.generatingReport = true;

    this.reportService.generateReport(
      this.selectedProjectId,
      this.selectedReportType,
      this.selectedFormat
    ).subscribe({
      next: (response) => {
        console.log(
          'Report generated:',
          response
        );
        this.generatingReport = false;
        this.showGenerateModal = false;
        alert(
          `${this.getReportTypeLabel(
            this.selectedReportType
          )} generated successfully as ${this.getFormatLabel(
            this.selectedFormat
          )}.`
        );
        this.loadReports();
      },
      error: (error) => {
        console.error('Report generation failed:', error);
        this.generatingReport = false;
        const message = error?.error?.detail || 'Unable to generate report.';
        alert(message);
      }
    });
  }

  openUploadModal(): void {
    this.showUploadModal = true;
    this.uploadingReport = false;
    this.selectedProjectId = null;
    this.uploadReportType = 'Project';
    this.selectedFile = null;
  }

  closeUploadModal(): void {
    if (this.uploadingReport) {
      return;
    }
    this.showUploadModal = false;
  }

  onUploadReportTypeChange(): void {
    // Clear previously selected file
    // because the allowed formats may change.
    this.selectedFile = null;
  }

  onFileSelected(event: Event): void {
    const input =
      event.target as HTMLInputElement;
    if (
      !input.files ||
      input.files.length === 0
    ) {
      this.selectedFile = null;
      return;
    }
    const file = input.files[0];
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension) {
      alert('Unable to determine the file format.');
      input.value = '';
      this.selectedFile = null;
      return;
    }
    /*
     * Convert actual file extension
     * to our internal format names.
     */
    const formatMap: {
      [key: string]: string
    } = {
      pdf: 'pdf',
      xlsx: 'excel',
      xls: 'excel',
      pptx: 'ppt'
    };
    const uploadedFormat = formatMap[extension];
    if (!uploadedFormat) {
      alert('Unsupported file format. Please upload PDF, Excel or PowerPoint.');
      input.value = '';
      this.selectedFile = null;
      return;
    }
    /*
     * Find selected report type
     */
    const reportType = this.reportTypes.find(type => type.value === this.uploadReportType);
    if (!reportType) {
      alert('Please select a report type first.');
      input.value = '';
      this.selectedFile = null;
      return;
    }
    /*
     * Check whether selected format
     * is allowed for selected report type.
     */
    if (
      !reportType.formats.includes(uploadedFormat)
    ) {
      alert(`${reportType.label} does not support ${this.getFormatLabel(uploadedFormat)} format.`);
      input.value = '';
      this.selectedFile = null;
      return;
    }
    /*
     * File is valid
     */
    this.selectedFile = file;
  }

  uploadReport(): void {
    if (
      this.selectedProjectId === null
    ) {
      alert('Please select a project.');
      return;
    }
    if (!this.uploadReportType) {
      alert('Please select a report type.');
      return;
    }
    if (!this.selectedFile) {
      alert('Please select a report file.');
      return;
    }

    /*
     * Validate the file again
     * before sending to backend.
     */
    const extension = this.selectedFile.name.split('.').pop()?.toLowerCase();
    const formatMap: {
      [key: string]: string
    } = {
      pdf: 'pdf',
      xlsx: 'excel',
      xls: 'excel',
      pptx: 'ppt'
    };
    const uploadedFormat = extension ? formatMap[extension] : null;
    const reportType = this.reportTypes.find(
        type => type.value === this.uploadReportType
      );
    if (
      !uploadedFormat || !reportType || !reportType.formats.includes(uploadedFormat)
    ) {
      alert('The selected file format is not valid for this report type.');
      return;
    }

    const username =
      this.getCurrentUsername();
    this.uploadingReport = true;
    this.reportService.uploadReport(
      this.selectedProjectId,
      this.uploadReportType,
      this.selectedFile
    ).subscribe({
      next: (response) => {
        console.log('Report uploaded:', response);
        this.uploadingReport = false;
        this.showUploadModal = false;
        this.selectedFile = null;
        alert('Report uploaded successfully.');
        this.loadReports();
      },
      error: (error) => {
        console.error('Report upload failed:',error);
        this.uploadingReport = false;
        const message = error?.error?.detail || 'Unable to upload report.';
        alert(message);
      }
    });
  }

  getCurrentUsername(): string {
    /*
     * Adjust this key if your login
     * stores the user under another name.
     */
    const storedUser = sessionStorage.getItem('user');
    if (!storedUser) {
      return 'User';
    }
    try {
      const user = JSON.parse(storedUser);
      return (
        user?.name || 'User'
      );
    } catch {
      return 'User';
    }
  }

  openReport(report: any): void {
    this.selectedReport = report;
    this.showViewModal = true;
  }

  closeViewModal(): void {
    this.showViewModal = false;
    this.selectedReport = null;
  }
  downloadReport(report: any): void {
    if (!report?.id) {
      alert('Invalid report.');
      return;
    }
    this.reportService
      .downloadReport(report.id)
      .subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = this.getDownloadFileName(report);
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.URL.revokeObjectURL(url);
        },
        error: (error) => {
          console.error('Download failed:', error);
          const message = error?.error?.detail || 'Unable to download report.'; alert(message);
        }
      });
  }

  getDownloadFileName(
    report: any
  ): string {
    const extension =
      this.getFormatExtension(
        report.format
      );
    const baseName = report.name
        ?.replace( /[^a-zA-Z0-9-_ ]/g,'')
        ?.replace(/\s+/g, '_' ) || 'report';
    return `${baseName}.${extension}`;
  }
  getFormatExtension(
    format: string
  ): string {
    switch (
    format?.toLowerCase()
    ) {
      case 'excel':
        return 'xlsx';
      case 'ppt':
        return 'pptx';
      case 'pdf':
        return 'pdf';
      default:
        return format;
    }
  }

  getReportTypeLabel(
    type: string
  ): string {
    const reportType = this.reportTypes.find(
        item => item.value === type
      );
    return (
      reportType?.label ||
      type
    );
  }

  getFormatLabel(
    format: string
  ): string {
    switch (
    format?.toLowerCase()
    ) {
      case 'excel':
        return 'Excel';
      case 'ppt':
        return 'PowerPoint';
      case 'pdf':
        return 'PDF';
      default:
        return format;
    }
  }
  getFormatIcon(
    format: string
  ): string {
    switch (
    format?.toLowerCase()
    ) {
      case 'excel':
        return '📊';
      case 'ppt':
        return '📽️';
      case 'pdf':
        return '📄';
      default:
        return '📁';
    }
  }

  get totalReports(): number {
    return this.reports.length;
  }

  get thisMonthCount(): number {
    const now = new Date();
    return this.reports.filter(
      report => {
        if (!report.date) {
          return false;
        }
        const reportDate = new Date(report.date);
        return (
          reportDate.getMonth() === now.getMonth() && reportDate.getFullYear() === now.getFullYear()
        );
      }
    ).length;
  }

  get completedReports(): number {
    return this.reports.filter(
      report =>
        report.status === 'Ready'
    ).length;
  }

  get aiGeneratedReports(): number {
    return this.reports.filter(
      report =>
        report.source === 'AI'
    ).length;
  }
}