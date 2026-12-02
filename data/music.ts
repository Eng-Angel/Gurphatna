/**
 * أغاني قسم «أغانينا» (الأسطوانة في الغرفة).
 *
 * الملفات موجودة في `public/music/`. عشان تضيفي أغنية: حطّي الملف هناك
 * وضيفي سطر هنا — الواجهة والمشغّل بيقروا من القائمة دي بس.
 */
export type Song = {
  id: string;
  title: string;
  artist: string;
  /** مسار الملف من جوه `public`. */
  src: string;
};

export const OUR_SONGS: Song[] = [
  {
    id: "yally-maak",
    title: "ياللي معاك",
    artist: "عمرو جابر",
    src: "/music/Albumaty.Com_amrw_gabr_yally_maak_.mp3",
  },
  {
    id: "ehsasy-maak",
    title: "إحساسي معاك",
    artist: "رامي صبري",
    src: "/music/Albumaty.Com_ramy_sbri_ehsasy_maak.mp3",
  },
];
