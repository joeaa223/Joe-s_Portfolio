export interface Profile {
  name: string;
  role: string;
  bio: string;
  location: string;
  availability: string;
  email: string;
  github?: string;
  website?: string;
  x?: string;
}

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  year: string;
  role: string;
  techStack: string[];
  coverImage: string;
  screenshots: string[];
  videoUrl?: string;
  liveUrl: string;
  repoUrl: string;
  highlights: string[];
  featured: boolean;
}
