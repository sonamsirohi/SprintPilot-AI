import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Sidebar } from '../../shared/sidebar/sidebar';
import { Sprint } from '../../services/sprint';
import { Project } from '../../services/project';
import { User } from '../../services/user';
import { Topbar } from '../topbar/topbar';

@Component({
  selector: 'app-new-sprint',
  imports: [Sidebar, FormsModule, Topbar],
  templateUrl: './new-sprint.html',
  styleUrl: './new-sprint.css'
})
export class NewSprint implements OnInit {

  projects: any[] = [];
  users: any[] = [];

  /*
   * Selected sprint members
   *
   * Example:
   * [
   *   {
   *     user_id: 1,
   *     name: 'Sonam Sirohi',
   *     available_hours: 40
   *   }
   * ]
   */
  selectedMembers: any[] = [];

  /*
   * Sprint form
   */
  sprint = {
    project_id: '',
    name: '',
    duration: '2 Weeks',
    start_date: '',
    end_date: '',
    goal: '',
    planned_story_points: null as number | null,
    status: 'Planned',
    is_active: false,
    generate_ai_plan: true
  };


  constructor(
    private router: Router,
    private sprintService: Sprint,
    private projectService: Project,
    private userService: User
  ) {}


  ngOnInit(): void {

    this.loadProjects();
    this.loadUsers();

  }


  /*
   * LOAD PROJECTS
   */
  loadProjects(): void {

    this.projectService.getProjects().subscribe({

      next: (response: any[]) => {

        console.log('PROJECTS:', response);

        this.projects = response;

      },

      error: (error) => {

        console.error('Failed to load projects:', error);

        alert('Unable to load projects.');

      }

    });

  }


  /*
   * LOAD USERS
   */
  loadUsers(): void {

    this.userService.getUsers().subscribe({

      next: (response: any[]) => {

        console.log('USERS:', response);

        this.users = response;

      },

      error: (error) => {

        console.error('Failed to load users:', error);

        alert('Unable to load team members.');

      }

    });

  }


  /*
   * CHECK WHETHER USER IS ALREADY
   * SELECTED AS SPRINT MEMBER
   */
  isMemberSelected(userId: number): boolean {

    return this.selectedMembers.some(
      member => member.user_id === userId
    );

  }


  /*
   * SELECT / DESELECT SPRINT MEMBER
   */
  toggleMember(user: any): void {

    const existingIndex = this.selectedMembers.findIndex(
      member => member.user_id === user.id
    );


    /*
     * USER IS ALREADY SELECTED
     * REMOVE USER
     */
    if (existingIndex >= 0) {

      this.selectedMembers.splice(existingIndex, 1);

    }

    /*
     * USER IS NOT SELECTED
     * ADD USER
     */
    else {

      this.selectedMembers.push({

        user_id: user.id,

        name: user.name,

        available_hours: 40

      });

    }

  }


  /*
   * CALCULATE TOTAL TEAM CAPACITY
   *
   * Example:
   *
   * Sonam = 40
   * Rahul = 32
   *
   * Total = 72
   */
  getTotalCapacity(): number {

    return this.selectedMembers.reduce(

      (total, member) =>
        total + Number(member.available_hours || 0),

      0

    );

  }


  /*
   * CREATE SPRINT
   */
  createSprint(): void {


    /*
     * PROJECT VALIDATION
     */
    if (!this.sprint.project_id) {

      alert('Please select a project.');

      return;

    }


    /*
     * SPRINT NAME VALIDATION
     */
    if (!this.sprint.name.trim()) {

      alert('Please enter sprint name.');

      return;

    }


    /*
     * START DATE VALIDATION
     */
    if (!this.sprint.start_date) {

      alert('Please select start date.');

      return;

    }


    /*
     * GOAL VALIDATION
     */
    if (!this.sprint.goal.trim()) {

      alert('Please enter sprint goal.');

      return;

    }


    /*
     * END DATE VALIDATION
     */
    if (
      this.sprint.end_date &&
      this.sprint.end_date < this.sprint.start_date
    ) {

      alert('End date cannot be before start date.');

      return;

    }


    /*
     * OPTIONAL:
     * REQUIRE AT LEAST ONE MEMBER
     */
    if (this.selectedMembers.length === 0) {

      alert('Please select at least one sprint member.');

      return;

    }


    /*
     * CREATE API REQUEST
     */
    const sprintData = {

      project_id: Number(
        this.sprint.project_id
      ),

      name: this.sprint.name.trim(),

      duration: this.sprint.duration,

      start_date: this.sprint.start_date,

      end_date:
        this.sprint.end_date || null,

      goal: this.sprint.goal.trim(),

      planned_story_points:
        this.sprint.planned_story_points,

      status: this.sprint.status,

      is_active:
        this.sprint.is_active,

      generate_ai_plan:
        this.sprint.generate_ai_plan,


      /*
       * SPRINT MEMBERS
       */
      members: this.selectedMembers.map(
        member => ({

          user_id: Number(
            member.user_id
          ),

          available_hours: Number(
            member.available_hours
          )

        })
      )

    };


    /*
     * CHECK REQUEST IN CONSOLE
     */
    console.log(
      'SPRINT DATA:',
      sprintData
    );


    /*
     * SEND REQUEST TO FASTAPI
     */
    this.sprintService
      .createSprint(sprintData)
      .subscribe({

        /*
         * SUCCESS
         */
        next: (response) => {

          console.log(
            'Sprint created:',
            response
          );

          alert(
            'Sprint created successfully.'
          );

          this.router.navigate([
            '/sprint-planning'
          ]);

        },


        /*
         * ERROR
         */
        error: (error) => {

          console.error(
            'Create sprint error:',
            error
          );


          if (error.error?.detail) {

            alert(
              error.error.detail
            );

          }

          else {

            alert(
              'Unable to create sprint.'
            );

          }

        }

      });

  }


  /*
   * CANCEL
   */
  cancel(): void {

    this.router.navigate([
      '/sprint-planning'
    ]);

  }

}