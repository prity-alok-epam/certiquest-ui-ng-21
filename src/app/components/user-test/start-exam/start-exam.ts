import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService, IndividualConfig } from 'ngx-toastr';
import { catchError, of } from 'rxjs';
import { Course } from '../../../models/course';
import { ExamMetaData, QuestionStatus, UserExamQuestions, QuestionDetails, StartExamRequest, UpdateUserQuestionChoice } from '../../../models/exam-models';
import { CoursesService } from '../../../services/courses';
import { Exam } from '../../../services/exam';

import hljs from 'highlight.js';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VideoScroll } from '../../video-scroll/video-scroll';

@Component({
  selector: 'app-start-exam',
  imports: [CommonModule, FormsModule, VideoScroll],
  templateUrl: './start-exam.html',
  styleUrl: './start-exam.css',
})
export class StartExam implements OnInit {

  showWarning = false;

  @Input() courseId: number = 0;
  @Input() existingExamId: number = 0;
  @Input() selectedCourse: Course | undefined | null = null;

  // Temporary User ID until authentication is implemented
  userId: number = 3;

  examMetaData: ExamMetaData | null = null;

  questionStatuses: QuestionStatus[] = [];

  userExamQuestions: UserExamQuestions[] = [];

  currentQuestionIndex: number = 0;
  selectedChoice: number | null = null;
  currentQuestionDetails: QuestionDetails | null = null;

  markForReview: boolean = false;
  isCodeChecked: boolean = false;

  selectedChoiceText: string = '';

  constructor(
    private examService: Exam,
    private router: Router,
    private toastr: ToastrService,
    private courseService: CoursesService
  ) {}

  ngOnInit(): void {

    // Get Course ID and User ID from session storage
    const storedCourseId = Number(sessionStorage.getItem('courseId'));
    const storedUserId = Number(sessionStorage.getItem('userId'));

    // Use input Course ID first, otherwise use session storage
    this.courseId = this.courseId || storedCourseId;

    // Temporary User ID until authentication is implemented
    this.userId = storedUserId > 0 ? storedUserId : 1;

    console.log('Course ID:', this.courseId);
    console.log('User ID:', this.userId);
    console.log('Existing Exam ID:', this.existingExamId);

    if (this.existingExamId > 0) {
      // Resume an existing exam
      this.getExamMetaData();
    }
    else if (this.courseId > 0) {
      // Start a new exam
      this.startExam();
    }
    else {
      console.error('Course ID is missing.');
      this.toastr.error('Unable to start exam. Course ID is missing.');
    }
  }

  // Load course details
  getCourses(): void {
    this.courseService.getAllCourses().subscribe({
      next: (courses) => {
        this.selectedCourse = courses.find(
          course => course.courseId === this.examMetaData?.courseId
        ) ?? null;
      },
      error: (error) => {
        console.error('Error loading courses:', error);
      }
    });
  }

  // Retrieve existing exam metadata
  getExamMetaData(): void {

    this.examService
      .getExamMetaData(this.existingExamId)
      .pipe(
        catchError((error) => {

          console.error('Error retrieving exam metadata:', error);

          if (error.status === 404 || error.status === 403) {
            this.router.navigate(['/user-exams']);
          }

          return of(null);
        })
      )
      .subscribe((response) => {

        if (!response) {
          return;
        }

        console.log('Exam retrieved successfully!', response);

        this.examMetaData = response;

        this.getCourses();

        if (!this.examMetaData.finishedOn) {
          this.loadExamQuestions();
        }
        else {
          const config: Partial<IndividualConfig> = {
            closeButton: false,
            progressBar: true,
            positionClass: 'toast-top-full-width',
          };

          this.toastr.info(
            'Your Exam has already been completed!',
            'Exam Completed',
            config
          );

          this.router.navigate(['/user-exams']);
        }
      });
  }

  // Start a new exam
  startExam(): void {

    const request: StartExamRequest = {
      userId: this.userId,
      courseId: this.courseId,
    };

    console.log('Starting exam with request:', request);

    this.examService.startExam(request).subscribe({
      next: (response) => {

        console.log('Exam started successfully!', response);

        this.examMetaData = response;

        this.getCourses();

        this.loadExamQuestions();
      },
      error: (error) => {
        console.error('Error starting exam:', error);
        this.toastr.error('Unable to start exam. Please try again.');
      }
    });
  }

  // Get current question from the question array
  get currentQuestion() {
    return this.userExamQuestions &&
      this.currentQuestionIndex >= 0 &&
      this.currentQuestionIndex < this.userExamQuestions.length
      ? this.userExamQuestions[this.currentQuestionIndex]
      : null;
  }

  // Initialize question status
  initializeQuestionStatuses(): void {

    this.questionStatuses = this.userExamQuestions.map((question) => ({
      questionId: question.questionId,
      status: question.selectedChoiceId > 0
        ? 'Answered'
        : 'Not Started',
    }));
  }

  // Load questions associated with this exam
  loadExamQuestions(): void {

    const examIdToLoad: number =
      this.existingExamId > 0
        ? this.existingExamId
        : this.examMetaData?.examId || 0;

    if (examIdToLoad < 1) {
      console.error('Invalid Exam ID:', examIdToLoad);
      return;
    }

    this.examService.getUserExamQuestions(examIdToLoad).subscribe({

      next: (response) => {

        console.log('Loaded user exam questions:', response);

        this.userExamQuestions = response ?? [];

        if (this.userExamQuestions.length === 0) {

          console.warn('No questions found for this exam.');

          this.currentQuestionDetails = null;

          this.toastr.warning(
            'No questions are available for this exam.'
          );

          return;
        }

        // Reset question index
        this.currentQuestionIndex = 0;

        this.initializeQuestionStatuses();

        const firstQuestion = this.userExamQuestions[0];

        this.loadQuestion(firstQuestion.questionId);
      },

      error: (error) => {
        console.error('Error loading exam questions:', error);
        this.toastr.error('Unable to load exam questions.');
      }

    });
  }

  // Load question text and choices
  loadQuestion(questionId: number): void {

    if (!questionId) {
      console.error('Invalid Question ID:', questionId);
      return;
    }

    const question = this.userExamQuestions.find(
      q => q.questionId === questionId
    );

    this.examService.getQuestionAndChoice(questionId).subscribe({

      next: (response) => {

        console.log('Question details received:', response);

        this.currentQuestionDetails = response;

        this.selectedChoice = question?.selectedChoiceId || null;

        this.markForReview = question?.reviewLater ?? false;

        this.showWarning = false;

        // Update selected choice text
        this.updateSelectedChoiceText();

      },

      error: (error) => {
        console.error('Error loading question details:', error);
        this.currentQuestionDetails = null;
        this.toastr.error('Unable to load question details.');
      }

    });
  }

  // Navigate to previous question
  goToPreviousQuestion(): void {

    this.saveCurrentQuestionState();

    if (this.currentQuestionIndex > 0) {

      this.currentQuestionIndex--;

      this.loadQuestion(
        this.userExamQuestions[this.currentQuestionIndex].questionId
      );
    }
  }

  // Save current question state locally
  saveCurrentQuestionState(): void {

    const currentQuestion =
      this.userExamQuestions[this.currentQuestionIndex];

    if (currentQuestion) {

      currentQuestion.selectedChoiceId =
        this.selectedChoice || 0;

      currentQuestion.reviewLater =
        this.markForReview;
    }
  }

  // Submit selected answer and move to next question
  submitAndNext(): void {

    const currentQuestion =
      this.userExamQuestions[this.currentQuestionIndex];

    if (!currentQuestion) {
      return;
    }

    this.showWarning = false;

    // Save review status even if no answer is selected
    this.saveCurrentQuestionState();

    // If no choice is selected, move to next question
    if (!this.selectedChoice) {

      this.moveToNextQuestion();

      return;
    }

    if (!this.examMetaData) {
      console.error('Exam metadata is missing.');
      return;
    }

    const userChoice: UpdateUserQuestionChoice = {

      examId: this.examMetaData.examId,

      examQuestionId: currentQuestion.examQuestionId,

      selectedChoiceId: this.selectedChoice,

      reviewLater: this.markForReview,
    };

    this.examService.updateUserChoice(userChoice).subscribe({

      next: () => {

        const questionStatus = this.questionStatuses.find(
          qs => qs.questionId === currentQuestion.questionId
        );

        if (questionStatus) {
          questionStatus.status = 'Answered';
        }

        this.saveCurrentQuestionState();

        this.moveToNextQuestion();
      },

      error: (error) => {
        console.error('Error updating user choice:', error);
        this.toastr.error('Unable to save your answer.');
      }

    });
  }

  // Move to next question
  private moveToNextQuestion(): void {

    if (this.currentQuestionIndex < this.userExamQuestions.length - 1) {

      this.currentQuestionIndex++;

      this.loadQuestion(
        this.userExamQuestions[this.currentQuestionIndex].questionId
      );

    }
    else {

      this.toastr.info(
        'You have reached the last question. Submit your exam for evaluation!'
      );

      console.log('Exam completed. Submit for evaluation!');

      this.router.navigate(['/exam/feedback'], {
        queryParams: {
          examId: this.examMetaData?.examId
        }
      });

    }
  }

  // Check whether a question is marked for review
  checkReviewStatus(questionId: number): boolean {

    const question = this.userExamQuestions.find(
      q => q.questionId === questionId
    );

    return question?.reviewLater ?? false;
  }

  // Split normal text and code sections
  splitQuestionText(
    questionText: string
  ): { text: string; isCode: boolean }[] {

    const regex = /```([\s\S]*?)```/g;

    const result: { text: string; isCode: boolean }[] = [];

    let lastIndex = 0;

    questionText.replace(regex, (match, code, index) => {

      if (lastIndex < index) {

        result.push({
          text: questionText.substring(lastIndex, index),
          isCode: false
        });

      }

      result.push({
        text: code,
        isCode: true
      });

      lastIndex = index + match.length;

      return match;
    });

    if (lastIndex < questionText.length) {

      result.push({
        text: questionText.substring(lastIndex),
        isCode: false
      });

    }

    return result;
  }

  // Check if question contains code
  isCodeQuestion(questionText: string | undefined): boolean {

    if (!questionText) {
      return false;
    }

    return questionText.includes('<code>') ||
           questionText.includes('```');
  }

  // Apply syntax highlighting
  ngAfterViewChecked(): void {

    document.querySelectorAll('pre code').forEach((block) => {

      if (!(block as HTMLElement).dataset['highlighted']) {
        hljs.highlightElement(block as HTMLElement);
      }

    });
  }

  // Update selected choice text
  updateSelectedChoiceText(): void {

    const selected = this.currentQuestionDetails?.choices.find(
      c => c.choiceId === this.selectedChoice
    );

    this.selectedChoiceText = selected
      ? selected.choiceText
      : '';
  }

}
