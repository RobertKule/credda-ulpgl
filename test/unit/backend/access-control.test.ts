import { describe, it, expect, vi, beforeEach } from 'vitest';

const h = vi.hoisted(() => {
  const session = { current: null as null | { user: { id: string; role: string } } };
  const touched = vi.fn();
  // Toute utilisation de la base est enregistrée : un accès refusé n'en fait aucune.
  const db: unknown = new Proxy({}, {
    get: (_t, model) => new Proxy({}, {
      get: (_m, op) => async () => { touched(`${String(model)}.${String(op)}`); return { id: 'x', role: 'SUPERADMIN' }; },
    }),
  });
  return { session, touched, db, upload: vi.fn(async () => 'https://exemple.test/f') };
});
vi.mock('@/lib/auth', () => ({ auth: async () => h.session.current }));
vi.mock('@/lib/db', () => ({ db: h.db, prisma: h.db }));
vi.mock('@/lib/storage', () => ({ uploadFile: h.upload }));
vi.mock('@/services/mail-service', () => ({ sendApprovalNotification: vi.fn(), sendRejectionNotification: vi.fn(), sendContactNotification: vi.fn(), sendReplyNotification: vi.fn() }));

import * as publications from '@/app/[locale]/(dashboard)/admin/publications/actions';
import * as users from '@/app/[locale]/(dashboard)/admin/users/actions';
import * as messages from '@/services/message-actions';
import * as gallery from '@/services/gallery-actions';
import * as contact from '@/services/contact-actions';
import { uploadFileAction } from '@/services/storage-actions';
import { updateUserProfile, updateUserPassword, uploadUserProfileImage } from '@/services/user-actions';
import { POST as galleryPost } from '@/app/api/admin/gallery/route';
import { GET as articlesGet } from '@/app/api/admin/articles/route';

const fd = (bytes: number[] = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], name = 'a.png', type = 'image/png') => {
  const f = new FormData();
  f.append('file', new File([new Uint8Array(bytes)], name, { type }));
  return f;
};
const article = { title: 'T', type: 'RESEARCH', categorySlug: 'c', shortDescription: '', content: '', status: 'DRAFT' } as never;

const editorOnly: [string, () => Promise<unknown>][] = [
  ['createArticleAction', () => publications.createArticleAction(article)],
  ['updateArticleAction', () => publications.updateArticleAction('1', article)],
  ['deleteArticleAction', () => publications.deleteArticleAction('1')],
  ['uploadPublicationMedia', () => publications.uploadPublicationMedia(fd())],
  ['createGalleryImage', () => gallery.createGalleryImage({})],
  ['updateGalleryImage', () => gallery.updateGalleryImage({})],
  ['deleteGalleryImage', () => gallery.deleteGalleryImage('1')],
  ['uploadFileAction', () => uploadFileAction(fd())],
];
const adminOnly: [string, () => Promise<unknown>][] = [
  ['getMessages', () => messages.getMessages()],
  ['getMessage', () => messages.getMessage('1')],
  ['updateMessageStatus', () => messages.updateMessageStatus('1', 'READ')],
  ['archiveMessage', () => messages.archiveMessage('1')],
  ['getUnreadCount', () => messages.getUnreadCount()],
  ['getAllMessages', () => contact.getAllMessages()],
  ['getMessageStats', () => contact.getMessageStats()],
  ['replyToContactMessage', () => contact.replyToContactMessage('1', 'Bonjour')],
  ['uploadTeamMemberImage', () => users.uploadTeamMemberImage(fd())],
];
const selfOnly: [string, () => Promise<unknown>][] = [
  ['updateUserProfile', () => updateUserProfile('victime', { email: 'pirate@exemple.test' })],
  ['updateUserPassword', () => updateUserPassword('victime', { currentPassword: 'x', newPassword: 'yyyyyyyy' })],
];

async function expectRefused(call: () => Promise<unknown>) {
  const result = await call().catch((e: Error) => ({ error: e.message }));
  expect(result).toHaveProperty('error');
  expect(h.touched).not.toHaveBeenCalled();
  expect(h.upload).not.toHaveBeenCalled();
}

describe("Contrôle d'accès", () => {
  beforeEach(() => { vi.clearAllMocks(); h.session.current = null; });

  it.each([...editorOnly, ...adminOnly, ...selfOnly, ['uploadUserProfileImage', () => uploadUserProfileImage(fd())] as [string, () => Promise<unknown>]])(
    '%s est refusée sans connexion', (_n, call) => expectRefused(call));

  it.each([...editorOnly, ...adminOnly])('%s est refusée au rôle USER', (_n, call) => {
    h.session.current = { user: { id: 'u', role: 'USER' } };
    return expectRefused(call);
  });

  it.each(adminOnly)('%s est refusée au rôle EDITOR', (_n, call) => {
    h.session.current = { user: { id: 'u', role: 'EDITOR' } };
    return expectRefused(call);
  });

  it.each(selfOnly)("%s est refusée sur le compte d'un autre", (_n, call) => {
    h.session.current = { user: { id: 'moi', role: 'SUPERADMIN' } };
    return expectRefused(call);
  });

  it('un EDITOR peut supprimer un article et envoyer une image', async () => {
    h.session.current = { user: { id: 'u', role: 'EDITOR' } };
    await publications.deleteArticleAction('1');
    expect(h.touched).toHaveBeenCalledWith('article.delete');
    expect(await uploadFileAction(fd())).toEqual({ url: 'https://exemple.test/f' });
  });

  it('un fichier déguisé en image est refusé', async () => {
    h.session.current = { user: { id: 'u', role: 'EDITOR' } };
    const html = [...Buffer.from('<html><script>')];
    expect((await uploadFileAction(fd(html))).error).toMatch(/Format/);
    expect(h.upload).not.toHaveBeenCalled();
  });

  it('un ADMIN ne peut ni se nommer SUPERADMIN ni supprimer un SUPERADMIN', async () => {
    h.session.current = { user: { id: 'u', role: 'ADMIN' } };
    await expect(users.updateUserRole('u', 'SUPERADMIN')).rejects.toThrow(/non autorisé/);
    await expect(users.deleteUserAccount('chef')).rejects.toThrow(/non autorisé/);
    expect(h.touched).not.toHaveBeenCalledWith('user.update');
    expect(h.touched).not.toHaveBeenCalledWith('user.delete');
  });

  it('les routes API refusent un visiteur', async () => {
    const req = new Request('http://x.test', { method: 'POST', body: new FormData() });
    expect((await galleryPost(req as never)).status).toBe(401);
    expect((await articlesGet()).status).toBe(401);
    expect(h.touched).not.toHaveBeenCalled();
  });
});
