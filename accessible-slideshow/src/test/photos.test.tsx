import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { App } from '../app/App';
import { FMT, STRINGS } from '../i18n/strings';
import { mergePhotos, movePhoto } from '../project/photos';
import type { Photo } from '../project/photos';

const jpg = (name: string, size = 10) => new File([new Uint8Array(size)], name, { type: 'image/jpeg', lastModified: 1 });
const txt = (name: string) => new File(['hello'], name, { type: 'text/plain', lastModified: 1 });

beforeEach(() => {
  window.localStorage.clear();
  window.location.hash = '';
});

describe('mergePhotos', () => {
  it('appends in chosen order and never moves existing photos', () => {
    const first = mergePhotos([], [jpg('a.jpg'), jpg('b.jpg')]);
    const second = mergePhotos(first.photos, [jpg('c.jpg')]);
    expect(second.photos.map((p: Photo) => p.name)).toEqual(['a.jpg', 'b.jpg', 'c.jpg']);
    expect(second.added).toBe(1);
  });

  it('skips non-photos and duplicates (also within one batch)', () => {
    const first = mergePhotos([], [jpg('a.jpg')]);
    const r = mergePhotos(first.photos, [jpg('a.jpg'), txt('notes.txt'), jpg('b.jpg'), jpg('b.jpg')]);
    expect(r.photos.map((p: Photo) => p.name)).toEqual(['a.jpg', 'b.jpg']);
    expect(r).toMatchObject({ added: 1, notPhotos: 1, duplicates: 2 });
  });

  it('accepts a photo with empty MIME type by extension (some Android pickers)', () => {
    const f = new File(['x'], 'IMG_1.HEIC', { type: '' });
    expect(mergePhotos([], [f]).added).toBe(1);
  });

  it('gives each photo a unique id', () => {
    const r = mergePhotos([], [jpg('a.jpg'), jpg('b.jpg', 20)]);
    expect(new Set(r.photos.map((p: Photo) => p.id)).size).toBe(2);
  });
});

describe('movePhoto', () => {
  const names = (photos: Photo[]) => photos.map((p) => p.name);
  const three = () => mergePhotos([], [jpg('a.jpg'), jpg('b.jpg', 2), jpg('c.jpg', 3)]).photos;

  it('swaps with the previous item on "up"', () => {
    expect(names(movePhoto(three(), 1, 'up'))).toEqual(['b.jpg', 'a.jpg', 'c.jpg']);
  });

  it('swaps with the next item on "down"', () => {
    expect(names(movePhoto(three(), 1, 'down'))).toEqual(['a.jpg', 'c.jpg', 'b.jpg']);
  });

  it('is a no-op at the start (up) or end (down)', () => {
    const photos = three();
    expect(movePhoto(photos, 0, 'up')).toBe(photos);
    expect(movePhoto(photos, 2, 'down')).toBe(photos);
  });
});

describe.each([
  ['ar', STRINGS.ar, FMT.ar],
  ['en', STRINGS.en, FMT.en],
] as const)('Photos screen (%s)', (code, s, f) => {
  beforeEach(() => window.localStorage.setItem('ssm.lang', code));

  async function openPhotosScreen() {
    const user = userEvent.setup({ applyAccept: false });
    const view = render(<App />);
    await user.click(screen.getByRole('button', { name: s.createSlideshow }));
    await screen.findByRole('heading', { level: 1, name: s.photosTitle });
    const input = screen.getByTestId('photo-input') as HTMLInputElement;
    return { user, input, ...view };
  }

  it('starts empty with a clearly named button and an empty-state message', async () => {
    await openPhotosScreen();
    expect(screen.getByRole('button', { name: s.choosePhotos })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: f.photosHeading(0) })).toBeInTheDocument();
    expect(screen.getByText(s.noPhotosYet)).toBeInTheDocument();
  });

  it('lists chosen photos in order with position labels and announces the result', async () => {
    const { user, input } = await openPhotosScreen();
    await user.upload(input, [jpg('one.jpg'), jpg('two.jpg', 20), jpg('three.jpg', 30)]);

    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent(f.position(1, 3));
    expect(items[0]).toHaveTextContent('one.jpg');
    expect(items[2]).toHaveTextContent(f.position(3, 3));
    expect(screen.getByRole('heading', { level: 2, name: f.photosHeading(3) })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: s.addMorePhotos })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.added(3, 3)));
  });

  it('tells the user when files are skipped', async () => {
    const { user, input } = await openPhotosScreen();
    await user.upload(input, [jpg('a.jpg'), txt('notes.txt')]);
    await waitFor(() =>
      expect(screen.getByTestId('live-polite')).toHaveTextContent(`${f.added(1, 1)} ${f.skippedNotPhotos(1)}`),
    );
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(1);
  });

  it('removes a photo, announces it, and moves focus to the photo that took its place', async () => {
    const { user, input } = await openPhotosScreen();
    await user.upload(input, [jpg('a.jpg'), jpg('b.jpg', 20), jpg('c.jpg', 30)]);

    await user.click(screen.getByRole('button', { name: f.removeLabel(2, 'b.jpg') }));

    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    // c.jpg is now photo 2 and its Remove button holds focus
    await waitFor(() => expect(screen.getByRole('button', { name: f.removeLabel(2, 'c.jpg') })).toHaveFocus());
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.removed('b.jpg', 2)));
  });

  it('removing the last photo in the list focuses the previous one; removing the only photo focuses Choose photos', async () => {
    const { user, input } = await openPhotosScreen();
    await user.upload(input, [jpg('a.jpg'), jpg('b.jpg', 20)]);

    await user.click(screen.getByRole('button', { name: f.removeLabel(2, 'b.jpg') }));
    await waitFor(() => expect(screen.getByRole('button', { name: f.removeLabel(1, 'a.jpg') })).toHaveFocus());

    await user.click(screen.getByRole('button', { name: f.removeLabel(1, 'a.jpg') }));
    await waitFor(() => expect(screen.getByRole('button', { name: s.choosePhotos })).toHaveFocus());
    expect(screen.getByText(s.noPhotosYet)).toBeInTheDocument();
  });

  it('moves a photo up and down, announces the new position, and keeps focus on the moved item', async () => {
    const { user, input } = await openPhotosScreen();
    await user.upload(input, [jpg('a.jpg'), jpg('b.jpg', 20), jpg('c.jpg', 30)]);

    await user.click(screen.getByRole('button', { name: f.moveDownLabel(1, 'a.jpg') }));
    let items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('b.jpg');
    expect(items[1]).toHaveTextContent('a.jpg');
    await waitFor(() => expect(screen.getByRole('button', { name: f.moveDownLabel(2, 'a.jpg') })).toHaveFocus());
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.moved('a.jpg', 2, 3)));

    await user.click(screen.getByRole('button', { name: f.moveUpLabel(2, 'a.jpg') }));
    items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('a.jpg');
    // a.jpg is back at the top, so its Move up button is now disabled;
    // focus falls back to its Move down button instead of being lost.
    await waitFor(() => expect(screen.getByRole('button', { name: f.moveDownLabel(1, 'a.jpg') })).toHaveFocus());
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.moved('a.jpg', 1, 3)));
  });

  it('disables Move up on the first photo and Move down on the last, and falls back focus to the other move button at an edge', async () => {
    const { user, input } = await openPhotosScreen();
    await user.upload(input, [jpg('a.jpg'), jpg('b.jpg', 20)]);

    expect(screen.getByRole('button', { name: f.moveUpLabel(1, 'a.jpg') })).toBeDisabled();
    expect(screen.getByRole('button', { name: f.moveDownLabel(2, 'b.jpg') })).toBeDisabled();

    // Move b.jpg up to the top; its Move up button becomes disabled there,
    // so focus should fall back to its Move down button instead of being lost.
    await user.click(screen.getByRole('button', { name: f.moveUpLabel(2, 'b.jpg') }));
    await waitFor(() => expect(screen.getByRole('button', { name: f.moveDownLabel(1, 'b.jpg') })).toHaveFocus());
  });

  it('keeps the project when going Back, and offers to continue it', async () => {
    const { user, input } = await openPhotosScreen();
    await user.upload(input, [jpg('a.jpg')]);
    await user.click(screen.getByRole('button', { name: s.backHome }));

    expect(await screen.findByText(f.projectSummary(1))).toBeInTheDocument();
    // Each project's Continue button has a unique aria-label (its text + creation date),
    // so match on the shared prefix rather than the exact visible label.
    const continuePrefix = f.continueProjectLabel('').replace(/\s+$/, '');
    await user.click(screen.getByRole('button', { name: (name) => name.startsWith(continuePrefix) }));
    await screen.findByRole('heading', { level: 1, name: s.photosTitle });
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(1);
  });

  it('has no axe violations with photos in the list', async () => {
    const { user, input, container } = await openPhotosScreen();
    await user.upload(input, [jpg('a.jpg'), jpg('b.jpg', 20)]);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Reload on the photos screen', () => {
  it('returns to home when there is no project in memory', async () => {
    window.location.hash = '#/photos';
    render(<App />);
    await waitFor(() => expect(window.location.hash).toBe('#/'));
    expect(screen.getByRole('heading', { level: 1, name: STRINGS.ar.appName })).toBeInTheDocument();
  });
});
