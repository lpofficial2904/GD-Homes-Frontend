'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';

export function ListingMediaUpload({ photos, brochure, change, setUploading }: { photos: string[]; brochure: string; change: (photos: string[], brochure: string) => void; setUploading: (value: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function upload(files: FileList | null, kind: 'photos' | 'brochure') {
    if (!files?.length || busy) return;
    if (kind === 'photos' && photos.length + files.length > 12) { setError('Use up to 12 photos in total. Remove an existing photo first.'); return; }
    setBusy(true); setUploading(true); setError('');
    try {
      const body = new FormData(); body.set('kind', kind);
      for (const file of Array.from(files)) body.append('files', file);
      const response = await fetch('/api/property-media', { method: 'POST', body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Upload failed.');
      change(kind === 'photos' ? [...photos, ...data.urls] : photos, kind === 'brochure' ? data.urls[0] : brochure);
    } catch (error) { setError(error instanceof Error ? error.message : 'Upload failed. Please retry.'); }
    finally { setBusy(false); setUploading(false); }
  }
  return <section className="listing-media-upload"><div><h4>Upload property photos</h4><p>Select multiple photos from your device. JPG, PNG or WebP, up to 5 MB each; 12 photos total. The first photo is your cover.</p><input type="file" aria-label="Upload property photos" multiple accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={event => { void upload(event.target.files, 'photos'); event.target.value = ''; }}/></div>{photos.length > 0 && <div className="upload-photo-grid">{photos.map((photo, index) => <div key={photo}><img src={photo} alt={`Selected property photo ${index + 1}`}/><span>{index === 0 ? 'Cover' : `Photo ${index + 1}`}</span><button type="button" aria-label={`Remove photo ${index + 1}`} disabled={busy} onClick={() => change(photos.filter((_, item) => item !== index), brochure)}>×</button>{index > 0 && <button type="button" className="make-cover" disabled={busy} onClick={() => change([photo, ...photos.filter((_, item) => item !== index)], brochure)}>Set cover</button>}</div>)}</div>}<div className="upload-brochure"><h4>Upload PDF brochure</h4><p>One PDF up to 10 MB. This appears in a separate brochure section below the property details.</p><input type="file" aria-label="Upload PDF brochure" accept="application/pdf,.pdf" disabled={busy} onChange={event => { void upload(event.target.files, 'brochure'); event.target.value = ''; }}/>{brochure && <p><a href={brochure} target="_blank" rel="noopener noreferrer">View selected brochure</a><button type="button" disabled={busy} onClick={() => change(photos, '')}>Remove</button></p>}</div>{busy && <p role="status">Uploading files, please wait...</p>}{error && <p role="alert" className="studio-field-error">{error}</p>}</section>;
}
