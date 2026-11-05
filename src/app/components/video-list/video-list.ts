import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Video, Videos } from '../../services/video';

@Component({
  selector: 'app-video-list',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './video-list.html',
  styleUrl: './video-list.css',
})
export class VideoList {
  filteredVideos: Videos[] = [];
  searchText = '';
  modalVideoId: string | null = null;

  constructor(private videoService: Video) {
    this.filterVideos();
  }

  filterVideos() {
    this.filteredVideos = this.videoService.getVideos(this.searchText);
  }

  onFilterChange() {
    this.filterVideos();
  }

  openVideo(url: string) {
    window.open(url, '_blank');
  }

  getThumbnail(videoId: string): string {
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  }

  openModal(videoId: string) {
    this.modalVideoId = videoId;
  }

  closeModal() {
    this.modalVideoId = null;
  }

  openVideoInNewTab(url: string) {
    window.open(url, '_blank');
  }
}
