import { CommonModule } from '@angular/common';
import { Component, Input, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Video, Videos } from '../../services/video';

@Component({
  selector: 'app-video-scroll',
  imports: [FormsModule,CommonModule],
  templateUrl: './video-scroll.html',
  styleUrl: './video-scroll.css',
})
export class VideoScroll {
    referenceVideos: Videos[] = [];
  @Input() courseTopic: string = '';
  constructor(private videoService: Video) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.referenceVideos = this.videoService.getVideos(this.courseTopic);
  }

  ngOnInit() {
    this.referenceVideos = this.videoService.getVideos(this.courseTopic);
  }

  // Extract YouTube video ID and generate thumbnail URL
  getThumbnail(url: string): string {
    const videoId = this.extractVideoId(url);
    return `https://img.youtube.com/vi/${videoId}/0.jpg`;
  }

  // Helper function to extract video ID from URL
  extractVideoId(url: string): string | null {
    const match = url.match(/v=([^&]+)/);
    return match ? match[1] : null;
  }

  // Open video in a new tab
  openVideo(url: string): void {
    window.open(url, '_blank');
  }
}
