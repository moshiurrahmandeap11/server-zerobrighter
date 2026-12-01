export interface ICmsSectionCreate {
  key: string;
  page?: string;
  title?: string;
  subtitle?: string;
  content?: Record<string, unknown>;
  mediaUrl?: string;
  mediaPublicId?: string;
  isPublished?: boolean;
  sortOrder?: number;
}

export interface ICmsSectionUpdate {
  page?: string;
  title?: string | null;
  subtitle?: string | null;
  content?: Record<string, unknown>;
  mediaUrl?: string | null;
  mediaPublicId?: string | null;
  isPublished?: boolean;
  sortOrder?: number;
}
