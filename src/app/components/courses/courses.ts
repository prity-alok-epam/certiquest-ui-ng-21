
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { CoursesService } from '../../services/courses';
import { Course } from '../../models/course';
import { TechFilter } from '../tech-filter/tech-filter';

@Component({
  selector: 'app-courses',
  imports: [CommonModule, FormsModule, TechFilter],
  templateUrl: './courses.html',
  styleUrl: './courses.css',
})
export class Courses implements OnInit, OnDestroy {

  courses: Course[] = [];
  filteredCourses: Course[] = [];

  onlyAvailableTest = false;
  userId: number = 3;

  // Default selected technology
  technologySelected: string = 'Azure';

  // Search term received from Header
  searchTerm: string = '';

  private readonly destroying$ = new Subject<void>();

  techData = [
    { name: 'Angular', image: '../../../assets/technologies/angular.svg' },
    { name: 'React', image: '../../../assets/technologies/react.svg' },
    { name: 'Azure', image: '../../../assets/technologies/azure.svg' },
    {
      name: '.Net Core',
      image: '../../../assets/technologies/dotnet-core.svg',
    },
    {
      name: 'Javascript',
      image: '../../../assets/technologies/javascript.svg',
    },
    { name: 'Java', image: '../../../assets/technologies/java.svg' },
    { name: 'SQL', image: '../../../assets/technologies/sql.svg' },
    {
      name: 'React Native',
      image: '../../../assets/technologies/react-native.svg',
    },
    { name: 'AWS', image: '../../../assets/technologies/aws.svg' },
    { name: 'Docker', image: '../../../assets/technologies/docker.svg' },
  ];

  constructor(
    private courseService: CoursesService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {

    // Load courses from API
    this.loadCourses();

    // Read search term from Header query parameters
    this.route.queryParamMap
      .pipe(takeUntil(this.destroying$))
      .subscribe((params) => {
        this.searchTerm = params.get('search') || '';
        this.applyFilters();
      });
  }

  // Technology selection
  onTechSelected(tech: string): void {
    console.log(`${tech} selected`);

    this.technologySelected = tech;

    // Clear header search when a technology is selected
    this.searchTerm = '';

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { search: null },
      queryParamsHandling: 'merge',
    });

    this.applyFilters();
  }

  // Apply search, technology and available-test filters
  applyFilters(): void {

    let filtered = [...this.courses];

    // If search term exists, search across all course titles
    if (this.searchTerm.trim()) {
      const searchText = this.searchTerm.trim().toLowerCase();

      filtered = filtered.filter((course) =>
        course.title?.toLowerCase().includes(searchText)
      );
    } else {
      // Otherwise, filter by selected technology
      filtered = filtered.filter((course) =>
        course.title?.toLowerCase().includes(
          this.technologySelected.toLowerCase()
        )
      );
    }

    // Show only courses having available questions
    if (this.onlyAvailableTest) {
      filtered = filtered.filter(
        (course) => course.questionsAvailable
      );
    }

    this.filteredCourses = filtered;
  }

  // Get courses for a particular technology
  getCoursesForTech(tech: string): Course[] {
    return this.courses.filter((course) =>
      course.title?.toLowerCase().includes(tech.toLowerCase())
    );
  }

  // Available tests checkbox
  filterAvailableTests(): void {
    this.applyFilters();
  }

  // Load courses from API
  loadCourses(): void {
    this.courseService
      .getAllCourses()
      .pipe(takeUntil(this.destroying$))
      .subscribe({
        next: (courses) => {
          this.courses = courses || [];
          this.applyFilters();
        },
        error: (error) => {
          console.error('Error loading courses:', error);
          this.courses = [];
          this.filteredCourses = [];
        },
      });
  }

  // Start exam
  startTest(courseId: number): void {
    console.log(`Start test for course ID: ${courseId}`);

    // Store user and course information
    sessionStorage.setItem('userId', this.userId.toString());
    sessionStorage.setItem('courseId', courseId.toString());

    // Navigate to exam start page
    this.router.navigate(['/exam/start']);
  }

  ngOnDestroy(): void {
    this.destroying$.next();
    this.destroying$.complete();
  }
}
