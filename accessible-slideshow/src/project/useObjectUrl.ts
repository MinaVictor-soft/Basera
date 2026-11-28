import { useEffect, useState } from 'react';

/**
 * Creates a blob: URL for a File and revokes it automatically when the file
 * changes or the component unmounts. Returns null for a missing file, or while
 * the URL for a new file has not been created yet.
 */
export function useObjectUrl(file: File | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  return url;
}
