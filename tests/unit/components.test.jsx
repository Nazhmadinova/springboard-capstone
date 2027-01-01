import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AudioButton from '../../src/components/AudioButton/AudioButton.jsx';
import NoteEditor from '../../src/components/NoteEditor/NoteEditor.jsx';
import PasswordInput from '../../src/components/PasswordInput/PasswordInput.jsx';
import SaveButton from '../../src/components/SaveButton/SaveButton.jsx';
import SavedWordCard from '../../src/components/SavedWordCard/SavedWordCard.jsx';
import SearchBar from '../../src/components/SearchBar/SearchBar.jsx';
import { useAuth } from '../../src/context/AuthContext.jsx';
import { getSavedWords, saveWord } from '../../src/utils/apiClient.js';

// Replace the router, login state, and API with fake versions we control
const push = vi.hoisted(() => vi.fn());
vi.mock('next/router', () => ({ useRouter: () => ({ push }) }));
vi.mock('../../src/context/AuthContext.jsx', () => ({ useAuth: vi.fn() }));
vi.mock('../../src/utils/apiClient.js', () => ({ getSavedWords: vi.fn(), saveWord: vi.fn() }));

beforeEach(() => {
  push.mockReset();
  saveWord.mockReset();
});

describe('SearchBar', () => {
  it('opens the word page', async () => {
    render(<SearchBar />);
    await userEvent.type(screen.getByLabelText('Search for a word'), '  Happy {Enter}');
    expect(push).toHaveBeenCalledWith('/words/happy');
  });

  it('shows an error for an invalid word', async () => {
    render(<SearchBar />);
    await userEvent.type(screen.getByLabelText('Search for a word'), '123{Enter}');
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});

describe('SaveButton', () => {
  const word = { word: 'happy', partOfSpeech: 'adjective', definition: 'Feeling pleasure.' };

  beforeEach(() => {
    useAuth.mockReturnValue({ user: { username: 'sam' }, isLoading: false });
    getSavedWords.mockResolvedValue({ savedWords: [] });
  });

  it('lets the user add a note before saving', async () => {
    saveWord.mockResolvedValue({});
    render(<SaveButton {...word} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save word' }));
    expect(saveWord).not.toHaveBeenCalled();

    await userEvent.type(await screen.findByLabelText('Add a note (optional)'), 'From a song');
    await userEvent.click(screen.getByRole('button', { name: 'Save to My Vocabulary' }));
    expect(saveWord).toHaveBeenCalledWith({ ...word, notes: 'From a song' });
    expect(await screen.findByRole('button', { name: 'Saved' })).toBeDisabled();
  });

  it('keeps the note when saving fails', async () => {
    saveWord.mockRejectedValue(new Error('Server problem'));
    render(<SaveButton {...word} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save word' }));
    await userEvent.type(await screen.findByLabelText('Add a note (optional)'), 'From a song');
    await userEvent.click(screen.getByRole('button', { name: 'Save to My Vocabulary' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Server problem');
    expect(screen.getByLabelText('Add a note (optional)')).toHaveValue('From a song');
  });

  it('does not ask for a note when the word is already saved', async () => {
    getSavedWords.mockResolvedValue({ savedWords: [{ normalizedWord: 'happy' }] });
    render(<SaveButton {...word} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save word' }));
    expect(await screen.findByRole('button', { name: 'Saved' })).toBeDisabled();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('sends a visitor to log in and remembers the word', async () => {
    useAuth.mockReturnValue({ user: null, isLoading: false });
    render(<SaveButton {...word} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save word' }));
    expect(push).toHaveBeenCalledWith('/login?next=%2Fwords%2Fhappy');
    expect(saveWord).not.toHaveBeenCalled();
  });
});

describe('AudioButton', () => {
  const speak = vi.fn((speech) => speech.onend());

  // The pretend browser has no sound, so we provide fake audio tools
  function fakeSound(play) {
    speak.mockClear();
    vi.stubGlobal('Audio', class { play = play; });
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
    vi.stubGlobal('speechSynthesis', { speak });
  }

  it('plays the recording when it works', async () => {
    const play = vi.fn(async () => {});
    fakeSound(play);
    render(<AudioButton word="happy" audioUrl="https://example.com/happy.mp3" />);
    await userEvent.click(screen.getByRole('button', { name: 'Listen to happy' }));
    expect(play).toHaveBeenCalled();
    expect(speak).not.toHaveBeenCalled();
  });

  it.each(['https://example.com/blocked.mp3', ''])(
    'uses the browser voice when the recording is blocked or missing ("%s")',
    async (audioUrl) => {
      fakeSound(async () => { throw new Error('403'); });
      render(<AudioButton word="happy" audioUrl={audioUrl} />);
      await userEvent.click(screen.getByRole('button', { name: 'Listen to happy' }));
      expect(speak.mock.calls[0][0].text).toBe('happy');
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    }
  );
});

describe('PasswordInput', () => {
  it('disables the eye icon while the password is empty', () => {
    render(<PasswordInput label="Password" value="" onChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Show password' })).toBeDisabled();
  });

  it('shows and hides the password', async () => {
    render(<PasswordInput label="Password" value="secret" onChange={() => {}} />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    await userEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  });
});

describe('NoteEditor', () => {
  it('sends the edited note to the parent', async () => {
    const onSave = vi.fn().mockResolvedValue();
    render(<NoteEditor word="happy" notes="Old note" onSave={onSave} />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit note for happy' }));
    const textBox = screen.getByLabelText('Note for happy');
    await userEvent.clear(textBox);
    await userEvent.type(textBox, 'New note');
    await userEvent.click(screen.getByRole('button', { name: 'Save note' }));
    expect(onSave).toHaveBeenCalledWith('New note');
  });

  it('does not save a note that is too long', async () => {
    render(<NoteEditor word="happy" notes={'a'.repeat(500)} onSave={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit note for happy' }));
    expect(screen.getByText('500 / 500')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save note' })).toBeEnabled();

    await userEvent.type(screen.getByLabelText('Note for happy'), 'b');
    expect(screen.getByText(/501 \/ 500/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save note' })).toBeDisabled();
  });
});

describe('SavedWordCard', () => {
  const savedWord = { _id: '1', word: 'happy', normalizedWord: 'happy', notes: '' };

  beforeEach(() => {
    // The pretend browser cannot open dialogs, so we provide simple versions
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function close() {
      this.open = false;
    };
  });

  it('removes the word only after the user confirms', async () => {
    const onDelete = vi.fn().mockResolvedValue();
    render(<SavedWordCard savedWord={savedWord} onUpdateNotes={vi.fn()} onDelete={onDelete} />);

    await userEvent.click(screen.getByRole('button', { name: 'Remove happy' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onDelete).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Remove happy' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onDelete).toHaveBeenCalledWith('1');
  });
});
