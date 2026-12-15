export interface StorySection {
  type: "paragraph" | "heading" | "quote" | "image";
  content: string;
  caption?: string;
}

export interface Story {
  id: number;
  title: string;
  author: string;
  authorRole: string;
  date: string;
  readTime: string;
  tag: string;
  image: string;
  excerpt: string;
  body: StorySection[];
  gallery: { src: string; caption: string }[];
}
