export interface Achievement {
  year: string;
  title: string;
  location: string;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  grade: string;
  bio: string;
  fullBio: string;
  image: string;
  social: string;
  email: string;
  experience: string;
  specialization: string[];
  achievements: Achievement[];
  gallery: { src: string; caption: string }[];
  teaches: string[];
}
