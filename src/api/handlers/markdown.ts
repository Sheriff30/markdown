import type { Doc, SaveDocDto, SharedDoc, Version } from '@app-types';

import { asSomebody, database } from './session';

/** Why a page wasn't saved: somebody saved it elsewhere meanwhile, it was deleted, or the network. */
export type SaveProblem = 'changed' | 'gone' | 'full' | 'failed';
const PROBLEMS = new Set<string>(['changed', 'gone', 'full']);
export const problemOf = (error: unknown): SaveProblem => {
  const message = (error as { message?: string } | null)?.message ?? '';
  return PROBLEMS.has(message) ? (message as SaveProblem) : 'failed';
};

export const docsApi = {
  async list(language: string): Promise<Doc[]> {
    const { data, error } = await (await asSomebody()).rpc('open_drawer', { p_lang: language });
    if (error) throw error;
    return data.map(({ id, name, content, revision, is_shared, created_at }) => ({
      id,
      name,
      content,
      revision,
      isShared: is_shared,
      createdAt: created_at,
    }));
  },
  async make({ name, content }: Pick<Doc, 'name' | 'content'>): Promise<string> {
    const { data, error } = await (await asSomebody()).rpc('make', { p_name: name, p_content: content });
    if (error) throw error;
    return data;
  },
  /** The new revision's number. */
  async save({ id, name, content, revision }: SaveDocDto): Promise<number> {
    const { data, error } = await (await asSomebody()).rpc('save', { p_id: id, p_name: name, p_content: content, p_from: revision });
    if (error) throw error;
    return data;
  },
  async share({ id, isShared }: Pick<Doc, 'id' | 'isShared'>): Promise<void> {
    const { error } = await (await asSomebody()).rpc('share', { p_id: id, p_is_shared: isShared });
    if (error) throw error;
  },
  async remove(id: string): Promise<void> {
    const { error } = await (await asSomebody()).from('docs').delete().eq('id', id);
    if (error) throw error;
  },
  async versions(id: string): Promise<Version[]> {
    const { data, error } = await (
      await asSomebody()
    )
      .from('versions')
      .select('name, content, revision, saved_at')
      .eq('doc', id)
      .order('revision', { ascending: false });
    if (error) throw error;
    return data.map(({ saved_at, ...version }) => ({ ...version, savedAt: saved_at }));
  },
  async readShared(id: string): Promise<SharedDoc | null> {
    const { data, error } = await (await database()).rpc('read_shared', { p_id: id });
    if (error) throw error;
    const [doc] = data;
    return doc ? { name: doc.name, content: doc.content, updatedAt: doc.updated_at } : null;
  },
};
