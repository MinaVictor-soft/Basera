import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { App } from '../app/App';
import { STRINGS } from '../i18n/strings';

const ar = STRINGS.ar;
const en = STRINGS.en;

beforeEach(() => {
  window.localStorage.clear();
  window.location.hash = '';
  document.title = '';
  document.documentElement.lang = '';
  document.documentElement.dir = '';
});

describe('Language defaults', () => {
  it('starts in Arabic, right-to-left, regardless of saved state being empty', () => {
    render(<App />);
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByRole('heading', { level: 1, name: ar.appName })).toBeInTheDocument();
    expect(document.title).toBe(ar.appName);
  });

  it('switches to English, flips direction, keeps focus on the switch, and announces in English', async () => {
    const user = userEvent.setup();
    render(<App />);
    const toEnglish = screen.getByRole('button', { name: 'English' });
    expect(toEnglish).toHaveAttribute('lang', 'en');

    await user.click(toEnglish);

    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
    expect(screen.getByRole('heading', { level: 1, name: en.appName })).toBeInTheDocument();
    expect(document.title).toBe(en.appName);
    // same button element, now offering Arabic, still focused
    const toArabic = screen.getByRole('button', { name: 'العربية' });
    expect(toArabic).toHaveFocus();
    expect(toArabic).toHaveAttribute('lang', 'ar');
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(en.announceLangChanged));
  });

  it('remembers the choice', async () => {
    const user = userEvent.setup();
    const first = render(<App />);
    await user.click(screen.getByRole('button', { name: 'English' }));
    first.unmount();
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: en.appName })).toBeInTheDocument();
  });

  it('both languages have the same keys, none empty', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(ar).sort());
    for (const lang of [ar, en]) for (const v of Object.values(lang)) expect(v.trim()).not.toBe('');
  });
});

describe.each([
  ['ar', ar],
  ['en', en],
] as const)('Home screen (%s)', (code, s) => {
  beforeEach(() => window.localStorage.setItem('ssm.lang', code));

  it('has one h1, a named primary button, and no axe violations', async () => {
    const { container } = render(<App />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('button', { name: s.createSlideshow })).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('does not steal focus on first load', () => {
    render(<App />);
    expect(document.body).toHaveFocus();
  });

  it('moves focus to the new screen heading and back again', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: s.createSlideshow }));
    const next = await screen.findByRole('heading', { level: 1, name: s.photosTitle });
    await waitFor(() => expect(next).toHaveFocus());
    expect(document.title).toContain(s.photosTitle);

    await user.click(screen.getByRole('button', { name: s.backHome }));
    const home = await screen.findByRole('heading', { level: 1, name: s.appName });
    await waitFor(() => expect(home).toHaveFocus());
  });

  it('the second screen has no axe violations', async () => {
    window.location.hash = '#/new';
    const { container } = render(<App />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('skip link moves focus to main', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: s.skipToMain }));
    expect(screen.getByRole('main')).toHaveFocus();
  });
});

describe('Live regions', () => {
  it('exist from the first render', () => {
    render(<App />);
    expect(screen.getByTestId('live-polite')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByTestId('live-assertive')).toHaveAttribute('role', 'alert');
  });
});
