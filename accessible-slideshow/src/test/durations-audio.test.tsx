import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { App } from '../app/App';
import { FMT, STRINGS } from '../i18n/strings';
import { formatClock } from '../project/duration';

const jpg = (name: string, size = 10) => new File([new Uint8Array(size)], name, { type: 'image/jpeg', lastModified: 1 });
const mp3 = (name: string, size = 10) => new File([new Uint8Array(size)], name, { type: 'audio/mpeg', lastModified: 1 });
const txt = (name: string) => new File(['hello'], name, { type: 'text/plain', lastModified: 1 });

const s = STRINGS.en;
const f = FMT.en;

/** jsdom cannot decode real audio, so simulate the browser announcing a file's length. */
function mockDecodedDuration(audioElement: HTMLAudioElement, seconds: number) {
  Object.defineProperty(audioElement, 'duration', { value: seconds, configurable: true });
  fireEvent.loadedMetadata(audioElement);
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('ssm.lang', 'en');
  window.location.hash = '';
});

async function openAudioScreen() {
  const user = userEvent.setup({ applyAccept: false });
  const view = render(<App />);
  await user.click(screen.getByRole('button', { name: s.createSlideshow }));
  await screen.findByRole('heading', { level: 1, name: s.photosTitle });
  const photoInput = screen.getByTestId('photo-input') as HTMLInputElement;
  await user.upload(photoInput, [jpg('a.jpg'), jpg('b.jpg', 20)]);
  await user.click(screen.getByRole('button', { name: s.continueToAudio }));
  await screen.findByRole('heading', { level: 1, name: s.audioTitle });
  return { user, ...view };
}

async function openDurationsScreen() {
  const result = await openAudioScreen();
  await result.user.click(screen.getByRole('button', { name: s.continueToDurations }));
  await screen.findByRole('heading', { level: 1, name: s.durationsTitle });
  return result;
}

/** Opens Durations with two 2-photo, audio files already chosen and their lengths "decoded". */
async function openDurationsScreenWithKnownAudio(secondsEach: number) {
  const result = await openAudioScreen();
  const input = screen.getByTestId('audio-input') as HTMLInputElement;
  await result.user.upload(input, [mp3('one.mp3'), mp3('two.mp3', 20)]);
  const previews = screen.getAllByTestId('audio-preview') as HTMLAudioElement[];
  mockDecodedDuration(previews[0], secondsEach);
  mockDecodedDuration(previews[1], secondsEach);
  await result.user.click(screen.getByRole('button', { name: s.continueToDurations }));
  await screen.findByRole('heading', { level: 1, name: s.durationsTitle });
  return result;
}

describe('Audio screen', () => {
  it('starts empty with a clearly named button and an empty-state message', async () => {
    await openAudioScreen();
    expect(screen.getByRole('button', { name: s.chooseAudio })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: f.audioListHeading(0) })).toBeInTheDocument();
    expect(screen.getByText(s.noAudioYet)).toBeInTheDocument();
  });

  it('lists multiple chosen audio files in order, each with a preview player, and announces the result', async () => {
    const { user } = await openAudioScreen();
    const input = screen.getByTestId('audio-input') as HTMLInputElement;
    await user.upload(input, [mp3('one.mp3'), mp3('two.mp3', 20)]);

    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent(f.audioPosition(1, 2));
    expect(items[0]).toHaveTextContent('one.mp3');
    expect(screen.getByRole('heading', { level: 2, name: f.audioListHeading(2) })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: s.addMoreAudio })).toBeInTheDocument();

    const previews = screen.getAllByTestId('audio-preview');
    expect(previews).toHaveLength(2);
    expect(previews[0]).toHaveAttribute('aria-label', f.audioPreviewLabel('one.mp3'));
    expect(previews[0]).toHaveAttribute('controls');

    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.audioFilesAdded(2, 2)));
  });

  it('tells the user when files are skipped (not audio, or already added)', async () => {
    const { user } = await openAudioScreen();
    const input = screen.getByTestId('audio-input') as HTMLInputElement;
    await user.upload(input, [mp3('one.mp3'), txt('notes.txt')]);
    await waitFor(() =>
      expect(screen.getByTestId('live-polite')).toHaveTextContent(`${f.audioFilesAdded(1, 1)} ${f.skippedNotAudio(1)}`),
    );

    await user.upload(input, [mp3('one.mp3')]);
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.skippedDuplicateAudio(1)));
  });

  it('moves an audio file up and down, announces the new position, and keeps focus on the moved item', async () => {
    const { user } = await openAudioScreen();
    const input = screen.getByTestId('audio-input') as HTMLInputElement;
    await user.upload(input, [mp3('one.mp3'), mp3('two.mp3', 20)]);

    await user.click(screen.getByRole('button', { name: f.audioMoveDownLabel(1, 'one.mp3') }));
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('two.mp3');
    expect(items[1]).toHaveTextContent('one.mp3');
    await waitFor(() => expect(screen.getByRole('button', { name: f.audioMoveUpLabel(2, 'one.mp3') })).toHaveFocus());
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.moved('one.mp3', 2, 2)));
  });

  it('removes an audio file, announces it, and moves focus to the item that took its place', async () => {
    const { user } = await openAudioScreen();
    const input = screen.getByTestId('audio-input') as HTMLInputElement;
    await user.upload(input, [mp3('one.mp3'), mp3('two.mp3', 20), mp3('three.mp3', 30)]);

    await user.click(screen.getByRole('button', { name: f.audioRemoveLabel(2, 'two.mp3') }));
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    await waitFor(() => expect(screen.getByRole('button', { name: f.audioRemoveLabel(2, 'three.mp3') })).toHaveFocus());
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.audioTrackRemoved('two.mp3', 2)));
  });

  it('removing the only audio file focuses Choose audio files again', async () => {
    const { user } = await openAudioScreen();
    const input = screen.getByTestId('audio-input') as HTMLInputElement;
    await user.upload(input, [mp3('one.mp3')]);

    await user.click(screen.getByRole('button', { name: f.audioRemoveLabel(1, 'one.mp3') }));
    await waitFor(() => expect(screen.getByRole('button', { name: s.chooseAudio })).toHaveFocus());
    expect(screen.getByText(s.noAudioYet)).toBeInTheDocument();
  });

  it('has no axe violations with audio files in the list', async () => {
    const { user, container } = await openAudioScreen();
    const input = screen.getByTestId('audio-input') as HTMLInputElement;
    await user.upload(input, [mp3('one.mp3'), mp3('two.mp3', 20)]);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Durations screen', () => {
  it('shows a default duration control, a total summary, and no audio-matching section without audio', async () => {
    await openDurationsScreen();
    expect(screen.getAllByText(f.durationValue(3)).length).toBeGreaterThan(0);
    expect(screen.getByText(f.totalDuration(6))).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: s.distributeTitle })).not.toBeInTheDocument();
  });

  it('changes the default duration and announces it, without affecting existing photos until applied', async () => {
    const { user } = await openDurationsScreen();
    await user.click(screen.getByRole('button', { name: s.increaseDefaultDuration }));
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.defaultDurationChanged(3.5)));
    // existing photos are unaffected until "Apply to all" is pressed
    expect(screen.getByText(f.totalDuration(6))).toBeInTheDocument();
  });

  it('applies the default duration to every existing photo on demand', async () => {
    const { user } = await openDurationsScreen();
    await user.click(screen.getByRole('button', { name: s.increaseDefaultDuration })); // 3s -> 3.5s
    await user.click(screen.getByRole('button', { name: s.applyToAllButton }));

    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.appliedToAll(3.5, 2)));
    expect(screen.getByText(f.totalDuration(7))).toBeInTheDocument();
  });

  it('keeps the advanced options collapsed by default, with no axe violations either way', async () => {
    const { user, container } = await openDurationsScreen();
    // jsdom has no real layout engine, so a closed <details> doesn't actually hide its content from
    // queries the way a browser does; check the `open` attribute directly instead.
    expect(container.querySelector('details.more-options')).not.toHaveAttribute('open');
    expect(await axe(container)).toHaveNoViolations();

    await user.click(screen.getByText(s.moreOptionsSummary));
    expect(container.querySelector('details.more-options')).toHaveAttribute('open');
    expect(screen.getByRole('button', { name: s.generateRandomButton })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('generates random durations within the chosen range once advanced options are open', async () => {
    const { user } = await openDurationsScreen();
    await user.click(screen.getByText(s.moreOptionsSummary));
    await user.click(screen.getByRole('button', { name: s.increaseMaxRandom }));
    await user.click(screen.getByRole('button', { name: s.generateRandomButton }));

    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.randomGenerated(1, 6.5)));
    const totalText = screen.getByText(/Total slideshow length:/).textContent ?? '';
    const total = parseFloat(totalText.match(/[\d.]+/)?.[0] ?? 'NaN');
    expect(total).toBeGreaterThanOrEqual(2);
    expect(total).toBeLessThanOrEqual(13);
  });

  it('spreads durations evenly to match a target total independent of any audio file', async () => {
    const { user } = await openDurationsScreen();
    await user.click(screen.getByText(s.moreOptionsSummary));
    await user.click(screen.getByRole('button', { name: s.increaseTargetTotal })); // 5s -> 10s
    await user.click(screen.getByRole('button', { name: s.spreadToTotalButton }));

    const expectedText = f.targetTotalValue(formatClock(10), 10);
    await waitFor(() =>
      expect(screen.getByTestId('live-polite')).toHaveTextContent(f.spreadToTotal(5, expectedText)),
    );
    expect(screen.getByText(f.totalDuration(10))).toBeInTheDocument();
  });

  it('randomizes durations to match a target total, with varied (not necessarily equal) shares', async () => {
    const { user } = await openDurationsScreen();
    await user.click(screen.getByText(s.moreOptionsSummary));
    await user.click(screen.getByRole('button', { name: s.increaseTargetTotal })); // 5s -> 10s
    await user.click(screen.getByRole('button', { name: s.randomizeToTotalButton }));

    const expectedText = f.targetTotalValue(formatClock(10), 10);
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.randomizedToTotal(expectedText)));
    const totalText = screen.getByText(/Total slideshow length:/).textContent ?? '';
    const total = parseFloat(totalText.match(/[\d.]+/)?.[0] ?? 'NaN');
    expect(total).toBeGreaterThan(0);
  });

  it('adjusts one photo individually inside the advanced "customize each photo" list', async () => {
    const { user } = await openDurationsScreen();
    await user.click(screen.getByText(s.moreOptionsSummary));
    await user.click(screen.getByRole('button', { name: f.increaseDurationLabel(1, 'a.jpg') }));
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(f.durationChanged('a.jpg', 3.5)));
  });

  it('does not show the "match audio length" section when audio files were chosen but their length is not yet known', async () => {
    const result = await openAudioScreen();
    const input = screen.getByTestId('audio-input') as HTMLInputElement;
    await result.user.upload(input, [mp3('track.mp3')]);
    await result.user.click(screen.getByRole('button', { name: s.continueToDurations }));
    await screen.findByRole('heading', { level: 1, name: s.durationsTitle });

    // jsdom cannot decode real audio metadata, so the length stays unknown and the
    // audio-matching action correctly stays hidden rather than showing a stale total.
    expect(screen.queryByRole('heading', { name: s.distributeTitle })).not.toBeInTheDocument();
  });
});

describe('Durations screen with a known audio length', () => {
  it('shows the combined audio length alongside the total slideshow length', async () => {
    await openDurationsScreenWithKnownAudio(21); // 2 files x 21s = 42s combined
    expect(screen.getByText(f.audioLengthSummary(formatClock(42), 42, 2))).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: s.distributeTitle })).toBeInTheDocument();
  });

  it('matches the audio length evenly, and offers a randomized match too', async () => {
    const { user } = await openDurationsScreenWithKnownAudio(21); // 42s combined, 2 photos
    await user.click(screen.getByRole('button', { name: s.distributeButton }));
    await waitFor(() =>
      expect(screen.getByTestId('live-polite')).toHaveTextContent(f.distributed(21, formatClock(42))),
    );
    expect(screen.getByText(f.totalDuration(42))).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: s.randomizeToAudioButton }));
    const totalText = screen.getByText(/Total slideshow length:/).textContent ?? '';
    const total = parseFloat(totalText.match(/[\d.]+/)?.[0] ?? 'NaN');
    expect(total).toBeCloseTo(42, 0);
  });

  it('keeps a single photo\u2019s custom duration from pushing the total past the audio length', async () => {
    const { user } = await openDurationsScreenWithKnownAudio(2); // 4s combined, 2 photos at 3s default = 6s already over
    await user.click(screen.getByText(s.moreOptionsSummary));

    // a.jpg is already at 3s while b.jpg is also 3s (total 6s > 4s audio), so increasing
    // a.jpg further must be blocked: there is no budget left at all.
    expect(screen.getByRole('button', { name: f.increaseDurationLabel(1, 'a.jpg') })).toBeDisabled();
  });

  it('allows increasing a photo up to the remaining audio budget, then blocks further increases', async () => {
    const { user } = await openDurationsScreenWithKnownAudio(5); // 10s combined, 2 photos at 3s = 6s, 4s budget left
    await user.click(screen.getByText(s.moreOptionsSummary));

    // a.jpg can grow from 3s up to 3 + 4 = 7s before hitting the shared 10s ceiling.
    for (let i = 0; i < 8; i++) {
      // eslint-disable-next-line no-await-in-loop
      await user.click(screen.getByRole('button', { name: f.increaseDurationLabel(1, 'a.jpg') }));
    }
    expect(screen.getByText(f.totalDuration(10))).toBeInTheDocument();
    expect(screen.getByRole('button', { name: f.increaseDurationLabel(1, 'a.jpg') })).toBeDisabled();
  });

  it('has no axe violations with a known combined audio length', async () => {
    const { container } = await openDurationsScreenWithKnownAudio(21);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Reload on a project screen', () => {
  it.each(['#/durations', '#/audio'])('returns to home when there is no project in memory (%s)', async (hash) => {
    window.location.hash = hash;
    render(<App />);
    await waitFor(() => expect(window.location.hash).toBe('#/'));
    expect(screen.getByRole('heading', { level: 1, name: STRINGS.en.appName })).toBeInTheDocument();
  });
});
