
export type Role = 'user' | 'model';

export interface Message {
  role: Role;
  text: string;
  timestamp: Date;
  sources?: Array<{
    title: string;
    uri: string;
  }>;
}

export interface OrientationPath {
  id: string;
  title: string;
  description: string;
  icon: string;
}
