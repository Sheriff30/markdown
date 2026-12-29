export type Doc = {
  id: string;
  name: string;
  content: string;
  revision: number;
  isShared: boolean;
  createdAt: string;
};
export type SharedDoc = Pick<Doc, 'name' | 'content'> & { updatedAt: string };
export type Version = Pick<Doc, 'name' | 'content' | 'revision'> & { savedAt: string };
export type SaveDocDto = Pick<Doc, 'id' | 'name' | 'content' | 'revision'>;
