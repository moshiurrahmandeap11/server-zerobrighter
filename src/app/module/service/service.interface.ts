export interface IServiceCreate {
  title: string;
  slug?: string;
  shortDescription?: string;
  description: string;
  iconUrl?: string;
  coverImageUrl?: string;
  coverPublicId?: string;
  gallery?: Array<{ url: string; publicId?: string; type?: string }>;
  features?: string[];
  priceLabel?: string;
  isFeatured?: boolean;
  isActive?: boolean;
  sortOrder?: number;
}

export interface IServiceUpdate {
  title?: string;
  slug?: string;
  shortDescription?: string | null;
  description?: string;
  iconUrl?: string | null;
  coverImageUrl?: string | null;
  coverPublicId?: string | null;
  gallery?: Array<{ url: string; publicId?: string; type?: string }> | null;
  features?: string[];
  priceLabel?: string | null;
  isFeatured?: boolean;
  isActive?: boolean;
  sortOrder?: number;
}
