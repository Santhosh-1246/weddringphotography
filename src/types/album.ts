export interface Album {
  _id: string;
  clientName: string;
  eventName: string;
  slug?: string;
  location?: string;
  coverImage: string;
  coverFocus?: string;
  coverFocusMobile?: string;
  description: string;
  createdAt: string | Date;
}

export interface Photo {
  _id: string;
  albumId: string;
  imageUrl: string;
  width?: number;
  height?: number;
  sortOrder: number;
  createdAt: string | Date;
}

export interface AlbumWithPhotos extends Album {
  photos: Photo[];
}
