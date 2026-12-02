export type Memory = {
  id: string;
  type: "photo" | "video";
  src: string;
  poster?: string;
  caption: string;
  date?: string;
  chapter?: number;
};

export const MEMORIES: Memory[] = [
  {
    id: "photo1",
    type: "photo",
    src: "/photos/photo1.jpg",
    caption: "أول يوم... لسه بيضة ومنسمّع",
    date: "٢٥/٨/٢٠٢٥",
  },
  {
    id: "photo2",
    type: "photo",
    src: "/photos/photo2.jpg",
    caption: "من أحلى الأيام",
    date: "٢٥/٣/٢٠٢٦",
  },
];

export const CINEMA_MEMORIES: Memory[] = [
  {
    id: "video1",
    type: "video",
    src: "/photos/video1.mp4",
    poster: "/photos/video1-poster.webp",
    caption: "فيديو أول",
  },
  {
    id: "video2",
    type: "video",
    src: "/photos/video2.mp4",
    poster: "/photos/video2-poster.jpg",
    caption: "فيديو تاني",
  },
  {
    id: "video3",
    type: "video",
    src: "/photos/video3.mp4",
    poster: "/photos/photo1.jpg",
    caption: "فيديو ثالث",
  },
  {
    id: "video4",
    type: "video",
    src: "/photos/video4.mp4",
    poster: "/photos/photo2.jpg",
    caption: "فيديو رابع",
  },
  {
    id: "video5",
    type: "video",
    src: "/photos/video5.mp4",
    poster: "/photos/video5-poster.jpg",
    caption: "فيديو خامس",
  },
];
