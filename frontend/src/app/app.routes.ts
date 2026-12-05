import { Routes } from '@angular/router';
import { Landing } from './pages/landing/landing';
import { Dashboard } from './pages/dashboard/dashboard';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Projects } from './pages/projects/projects';
import { Tasks } from './pages/tasks/tasks';
import { SprintPlanning } from './pages/sprint-planning/sprint-planning';
import { AiAssistant } from './pages/ai-assistant/ai-assistant';
import { Requirements } from './pages/requirements/requirements';
import { Meetings } from './pages/meetings/meetings';
import { Documents } from './pages/documents/documents';
import { Reports } from './pages/reports/reports';
import { Settings } from './pages/settings/settings';
import { HelpSupport } from './pages/help-support/help-support';
import { CreateProject } from './pages/create-project/create-project';
import { NewTask } from './pages/new-task/new-task';
import { NewSprint } from './pages/new-sprint/new-sprint';
import { SprintSettings } from './pages/sprint-settings/sprint-settings';
import { AddRequirements } from './pages/add-requirements/add-requirements';
import { NewMeeting } from './pages/new-meeting/new-meeting';
import { SprintBoard } from './pages/sprint-board/sprint-board';
import { GenerateProjectPlan } from './pages/generate-project-plan/generate-project-plan';
import { GenerateTask } from './pages/generate-task/generate-task';
import { SummarizeMeeting } from './pages/summarize-meeting/summarize-meeting';
import { AskProjectDocument } from './pages/ask-project-document/ask-project-document';
import { ProjectPlan } from './pages/project-plan/project-plan';
import { ProjectPlanDetails } from './pages/project-plan-details/project-plan-details';
import { ProjectPlans } from './pages/project-plans/project-plans';

export const routes: Routes = [

    {
        path: '',
        component: Landing
    },
    {
        path: 'dashboard',
        component: Dashboard
    },
    {
        path: 'login',
        component: Login
    },
    {
        path: 'register',
        component: Register
    },
    {
        path: 'projects',
        component: Projects
    },
    {
        path: 'tasks',
        component: Tasks
    },
    {
        path: 'sprint-planning',
        component: SprintPlanning
    },
    {
        path: 'ai-assistant',
        component: AiAssistant
    },
    {
        path: 'requirements',
        component: Requirements
    },
    {
        path: 'meetings',
        component: Meetings
    },
    {
        path: 'documents',
        component: Documents
    },
    {
        path: 'reports',
        component: Reports
    },
    {
        path: 'settings',
        component: Settings
    },
    {
        path: 'help-support',
        component: HelpSupport
    },
    {
        path: 'create-project',
        component: CreateProject
    },
    {
        path: 'new-task',
        component: NewTask
    },
    {
        path: 'new-sprint',
        component: NewSprint
    },
    {
        path: 'sprint-settings',
        component: SprintSettings
    },
    {
        path: 'add-requirements',
        component: AddRequirements
    },
    {
        path: 'new-meeting',
        component: NewMeeting
    },
    {
        path: 'sprint-board/:id',
        component: SprintBoard
    },
    {
        path: 'generate-project-plan',
        component: GenerateProjectPlan
    },
    {
        path: 'generate-task',
        component: GenerateTask
    },
    {
        path: 'summarize-meeting',
        component: SummarizeMeeting
    },
    {
        path: 'ask-project-document',
        component: AskProjectDocument
    },
    {
        path: 'project-plan/:projectId',
        component: ProjectPlan
    },
    {
        path: 'project-plan-details/:projectId',
        component: ProjectPlanDetails
    },
    {
        path: 'project-plans',
        component: ProjectPlans
    },
];
