export interface CollectionItem {
  _id?: string;
  id: string; // slug e.g. "anush-aswini"
  slug: string;
  coupleName: string;
  year: string;
  category: string;
  location?: string;
  coverImage: string;
  /** CSS object-position for desktop cards & hero (e.g. "50% 20%") */
  coverFocus?: string;
  /** CSS object-position for portrait mobile hero (e.g. "50% 18%") */
  coverFocusMobile?: string;
  featuredImages: string[];
  galleryImages: string[];
  description?: string;
  order?: number;
  createdAt?: string | Date;
}
