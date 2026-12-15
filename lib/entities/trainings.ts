export interface TrainingDetail {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  label: string;
  day: string;
  time: string;
  location: string;
  image: string;
  description: string;
  fullDescription: string;
  level: string;
  duration: string;
  frequency: string;
  gear: string[];
  program: { title: string; description: string }[];
  clubProvides: string[];
}
