export interface TagData {
  name: string;
  description: string;
  isActive: boolean;
}

export interface Tag {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}
