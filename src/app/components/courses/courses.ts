
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { CoursesService } from '../../services/courses';
import { Login } from '../../services/login';
import { Course } from '../../models/course';
import { TechFilter } from '../tech-filter/tech-filter';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, TechFilter],
  templateUrl: './courses.html',
  styleUrl: './courses.css',
})
export class Courses implements OnInit, OnDestroy {

  courses: Course[] = [];
  filteredCourses: Course[] = [];

  onlyAvailableTest = false;
  userId = 0;

  technologySelected = 'Azure';
  searchTerm = '';

  private readonly destroying$ = new Subject<void>();

  techData = [
    { name: 'Angular', image: 'CertiQuest\src\assets\technologies/angular.svg' },
    { name: 'React', image: '../../../assets/technologies/react.svg' },
    { name: 'Azure', image: '../../../assets/technologies/azure.svg' },
    { name: '.Net Core', image: '../../../assets/technologies/dotnet-core.svg' },
    { name: 'Javascript', image: '../../../assets/technologies/javascript.svg' },
    { name: 'Java', image: '../../../assets/technologies/java.svg' },
    { name: 'SQL', image: '../../../assets/technologies/sql.svg' },
    { name: 'React Native', image: '../../../assets/technologies/react-native.svg' },
    { name: 'AWS', image: '../../../assets/technologies/aws.svg' },
    { name: 'Docker', image: '../../../assets/technologies/docker.svg' },
  ];

  constructor(
    private courseService: CoursesService,
    private loginService: Login,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {

    // Get the currently logged-in user's ID
    this.userId = this.loginService.userId;

    console.log('Logged-in User ID:', this.userId);

    // Load all available courses
    this.loadCourses();

    // Read search term from Header query parameters
    this.route.queryParamMap
      .pipe(takeUntil(this.destroying$))
      .subscribe((params) => {
        this.searchTerm = params.get('search') || '';
        this.applyFilters();
      });
  }

  onTechSelected(tech: string): void {
    this.technologySelected = tech;
    this.searchTerm = '';

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { search: null },
      queryParamsHandling: 'merge',
    });

    this.applyFilters();
  }

  applyFilters(): void {

    let filtered = [...this.courses];

    if (this.searchTerm.trim()) {
      const searchText = this.searchTerm.trim().toLowerCase();

      filtered = filtered.filter((course) =>
        course.title?.toLowerCase().includes(searchText)
      );
    } else {
      filtered = filtered.filter((course) =>
        course.title?.toLowerCase().includes(
          this.technologySelected.toLowerCase()
        )
      );
    }

    if (this.onlyAvailableTest) {
      filtered = filtered.filter(
        (course) => Number(course.questionCount) > 0
      );
    }

    this.filteredCourses = filtered;
  }

  getCoursesForTech(tech: string): Course[] {
    return this.courses.filter((course) =>
      course.title?.toLowerCase().includes(tech.toLowerCase())
    );
  }

  filterAvailableTests(): void {
    this.applyFilters();
  }

  loadCourses(): void {
    this.courseService
      .getAllCourses()
      .pipe(takeUntil(this.destroying$))
      .subscribe({
        next: (courses) => {
          this.courses = courses || [];
          console.log('Courses loaded:', this.courses);
          this.applyFilters();
        },
        error: (error) => {
          console.error('Error loading courses:', error);
          this.courses = [];
          this.filteredCourses = [];
        },
      });
  }

  startTest(courseId: number): void {

    if (!this.userId) {
      console.error('No logged-in user found.');
      return;
    }

    console.log(`Starting test for User ID: ${this.userId}, Course ID: ${courseId}`);

    sessionStorage.setItem('userId', this.userId.toString());
    sessionStorage.setItem('courseId', courseId.toString());

    this.router.navigate(['/exam/start']);
  }

  ngOnDestroy(): void {
    this.destroying$.next();
    this.destroying$.complete();
  }
}
