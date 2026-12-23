'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { draftPropertyPricing, listingPriceLabel, propertyPrice } from '@shared/property-pricing';
import { activeListingFields, canToggleListingField, isListingFieldEnabled, amenityOptions, furnishingOptions, listingPhotos, listingSteps, newListingDraft, plotAmenityOptions, splitChoices, toSquareFeet, validateListing, type ListingDraft, type ListingField } from '@shared/listing-fields';
import { PropertyMapPoint } from './property-map-point';
import { PropertyIcon } from './property-icon';
import { BrandLogo } from './brand-logo';
import { ListingMediaUpload } from './listing-media-upload';

type Props = { initialPurpose?: 'Buy' | 'Rent'; initialType?: string; busy: boolean; error: string; close: () => void; publish: (draft: ListingDraft) => Promise<void> };
export function ListingStudio({ busy, error, close, publish, initialPurpose, initialType }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<ListingDraft>(() => ({ ...newListingDraft(), ...(initialPurpose ? { purpose: initialPurpose } : {}), ...(initialType ? { type: initialType, areaUnit: initialType === 'Plot' ? 'Gaj (sq.yd)' : 'Sq.ft' } : {}) }));
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { modal?.close(); document.body.style.overflow = old; };
  }, []);
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }); heading.current?.focus({ preventScroll: true }); }, [step]);
  function set(key: string, value: string) {
    setDraft(previous => ({ ...previous, [key]: value, ...(key === 'type' ? { amenities: '', furnishingItems: '', ...((previous.type === 'Plot') !== (value === 'Plot') ? { area: '', areaUnit: value === 'Plot' ? 'Gaj (sq.yd)' : 'Sq.ft', price: '' } : {}) } : {}), ...(key === 'purpose' && previous.purpose !== value ? { price: '' } : {}) }));
    setErrors(previous => { const next = { ...previous }; delete next[key]; return next; });
  }
  function toggle(key: string, value: string) {
    const selected = splitChoices(draft[key]);
    set(key, (selected.includes(value) ? selected.filter(item => item !== value) : [...selected, value]).join('|'));
  }
  function toggleVisibility(key: string) {
    setDraft(previous => { const hidden = splitChoices(previous.hiddenFields); return { ...previous, hiddenFields: (hidden.includes(key) ? hidden.filter(item => item !== key) : [...hidden, key]).join('|') }; });
    setErrors(previous => { const next = { ...previous }; delete next[key]; return next; });
  }
  function visibilitySwitch(key: string, label: string) {
    const enabled = isListingFieldEnabled(draft, key);
    return <button type="button" role="switch" aria-checked={enabled} aria-label={`Show ${label.toLowerCase()} on property page`} className={`studio-visibility-switch${enabled ? ' is-on' : ''}`} onClick={() => toggleVisibility(key)}><span aria-hidden="true"/><b>{enabled ? 'On' : 'Off'}</b></button>;
  }
  function control(field: ListingField) {
    const { key, label } = field;
    const toggleable = canToggleListingField(key);
    const enabled = !toggleable || isListingFieldEnabled(draft, key);
    const displayLabel = key === 'purpose' ? 'What would you like to do?' : key === 'price' ? listingPriceLabel(draft) : label;
    const common = { disabled: !enabled || (key === 'purpose' && Boolean(initialPurpose)) || (key === 'type' && Boolean(initialType)), id: `listing-${key}`, name: key, required: field.required, 'aria-invalid': Boolean(errors[key]), 'aria-describedby': field.hint || errors[key] ? `listing-help-${key}` : undefined };
    return <div key={key} className={`studio-field${field.kind === 'textarea' || field.kind === 'checkbox' ? ' studio-field-wide' : ''}${enabled ? '' : ' is-off'}`}>
      {field.kind === 'checkbox' ? <label className="studio-confirm"><input {...common} type="checkbox" checked={draft[key] === 'yes'} onChange={e => set(key, e.target.checked ? 'yes' : '')}/><span>{label}</span></label> : <>
        <div className="studio-field-heading"><label htmlFor={`listing-${key}`}>{displayLabel}{field.required && enabled ? <span className="studio-required"> *</span> : !toggleable && <span className="studio-optional"> (optional)</span>}</label>{toggleable && visibilitySwitch(key, displayLabel)}</div>
        {field.kind === 'select' ? <select {...common} value={draft[key]} onChange={e => set(key, e.target.value)}><option value="">Select an option</option>{field.options?.filter(option => !(key === 'type' && initialPurpose && !initialType && option === 'Plot')).map(option => <option key={option} value={option}>{key === 'purpose' && option === 'Buy' ? 'Sell a property' : key === 'purpose' && option === 'Rent' ? 'Rent it out' : option}</option>)}</select> : field.kind === 'textarea' ? <textarea {...common} rows={key === 'description' ? 5 : 3} maxLength={field.maxLength} value={draft[key]} onChange={e => set(key, e.target.value)}/> : <input {...common} type={field.kind || 'text'} readOnly={['city', 'dealerPhone', 'dealerWhatsapp', 'dealerEmail'].includes(key)} min={field.min} max={field.max} minLength={field.minLength} maxLength={field.maxLength} step={field.kind === 'number' ? field.integer ? 1 : 'any' : undefined} inputMode={key === 'pincode' ? 'numeric' : undefined} autoComplete={key === 'contactName' ? 'name' : key === 'contactEmail' ? 'email' : key === 'contactPhone' ? 'tel' : undefined} value={draft[key]} onChange={e => set(key, e.target.value)}/>}</>}
      {!enabled && <p className="studio-field-hint">Hidden on the public property page.</p>}{enabled && (errors[key] || field.hint) && <p id={`listing-help-${key}`} className={errors[key] ? 'studio-field-error' : 'studio-field-hint'}>{errors[key] || field.hint}</p>}
    </div>;
  }
  function choices(key: string, label: string, options: readonly string[]) {
    return <fieldset className="studio-choice-section"><legend>{label}<span className="studio-optional"> (optional)</span></legend><div className="studio-choice-visibility">{visibilitySwitch(key, label)}<span>{isListingFieldEnabled(draft, key) ? 'Visible on property page' : 'Hidden on property page'}</span></div><fieldset disabled={!isListingFieldEnabled(draft, key)}><p>Select only facilities actually available at the property.</p><div className="studio-choice-grid">{options.map(option => <label key={option} className={splitChoices(draft[key]).includes(option) ? 'is-selected' : ''}><input type="checkbox" name={key} value={option} checked={splitChoices(draft[key]).includes(option)} onChange={() => toggle(key, option)}/><span>{option}</span></label>)}</div></fieldset>{isListingFieldEnabled(draft, key) && errors[key] && <p role="alert" className="studio-field-error">{errors[key]}</p>}</fieldset>;
  }
  async function submit() {
    if (busy || uploading) return;
    const found = validateListing(draft, step < 4 ? step : undefined);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      const target = activeListingFields(draft).find(field => field.key === first);
      if (target && target.step !== step) setStep(target.step);
      else (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus?.();
      return;
    }
    if (step < 4) setStep(step + 1);
    else await publish(draft);
  }
  const fields = activeListingFields(draft, step, true);
  const sections = [...new Set(fields.map(field => field.section))];
  const images = listingPhotos(draft);
  const squareFeet = toSquareFeet(Number(draft.area), draft.areaUnit);
  const calculation = draftPropertyPricing(draft);
  const shownPrice = propertyPrice({ type: draft.type, purpose: draft.purpose as 'Buy' | 'Rent', price: calculation.totalPrice, area: squareFeet, pricing: draft.type === 'Plot' ? { basis: 'per-gaj', ratePerGaj: Number(draft.price) } : undefined });
  const summary = activeListingFields(draft).filter(field => field.detail && draft[field.key] !== '');
  return <dialog ref={dialog} className="listing-studio studio-shell" aria-labelledby="studio-title" onCancel={event => { event.preventDefault(); if (!busy && !uploading) close(); }}>
    <header className="studio-header"><div className="studio-brand"><BrandLogo className="studio-original-logo"/><div><p>GD HOMES · PROPERTY STUDIO</p><h2 id="studio-title">A new chapter for your property</h2></div></div><button type="button" className="studio-close" aria-label="Close listing form" disabled={busy || uploading} onClick={close}>×</button></header>
    <nav className="studio-progress" aria-label="Listing progress">{listingSteps.map((label, index) => <button key={label} type="button" disabled={index >= step || busy} onClick={() => { setErrors({}); setStep(index); }} aria-current={index === step ? 'step' : undefined}><span className={index <= step ? 'is-active' : ''}>{index < step ? <PropertyIcon name="check"/> : index + 1}</span><span>{label}</span></button>)}</nav>
    <div className="studio-workspace"><aside className="studio-preview"><p className="eyebrow text-gold">Your listing, taking shape</p><div className="studio-preview-card"><div className="studio-preview-photo">{(draft.image.startsWith('https://') || draft.image.startsWith('/api/property-media/')) ? <img key={draft.image} src={draft.image} alt="Your property cover preview" onError={e => { e.currentTarget.style.visibility = 'hidden'; }}/> : <PropertyIcon name="home"/>}<span>{draft.purpose === 'Buy' ? 'For sale' : 'For rent'}</span></div><div><p className="studio-preview-price">{Number(draft.price) > 0 ? shownPrice.text : listingPriceLabel(draft)}{Number(draft.price) > 0 && shownPrice.suffix && <small> {shownPrice.suffix}</small>}</p><h3 className="editorial">{draft.title || 'Your property story'}</h3><p>{draft.locality || 'Your locality'}, Jaipur</p><p>{draft.type}{Number(draft.area) > 0 ? ` · ${draft.area} ${draft.areaUnit}` : ''}</p></div></div><div className="studio-preview-note"><PropertyIcon name="check"/><p>Clear details. Better enquiries.</p><span>Only the fields relevant to your property and listing purpose are shown. Contact details stay private.</span></div></aside>
      <div className="studio-main"><div ref={scroller} className="studio-scroll"><p className="eyebrow text-gold">Step {step + 1} of 5 · {draft.type} · {draft.purpose === 'Buy' ? 'Sale' : 'Rental'}</p><h3 ref={heading} tabIndex={-1} className="editorial studio-step-title">{['Start with your property.', 'Make every detail count.', 'Set clear expectations.', 'Show its best side.', 'Ready for its next chapter?'][step]}</h3><p className="studio-step-intro">{['Tell us what you are listing and where it is. Fields marked * are required.', 'Add accurate measurements and the facilities a buyer or tenant needs to know.', 'Make pricing, availability and transaction terms clear before someone enquires.', 'Use real, authorised photography and describe the property honestly.', 'Review the public listing, then add your private contact details and confirm.'][step]}</p>
        <p className="studio-visibility-note">Use On/Off beside each extra detail to control what appears on the property page. Core listing and contact fields remain required.</p><form id="listing-studio-form" ref={form} noValidate onSubmit={event => { event.preventDefault(); void submit(); }}><fieldset disabled={busy} className="studio-form-fields">
          {step === 4 && <section className="studio-review"><div className="studio-review-top"><span>{draft.purpose === 'Buy' ? 'For sale' : 'For rent'} · {draft.type}</span><button type="button" onClick={() => setStep(0)}>Edit listing</button></div><h4 className="editorial">{draft.title}</h4><p>{draft.locality}, Jaipur</p><strong>{shownPrice.text} {shownPrice.suffix}</strong>{draft.type === 'Plot' && <p>{shownPrice.totalLabel}: {shownPrice.totalText}</p>}<p>{Number.isFinite(squareFeet) ? squareFeet.toLocaleString('en-IN') : ''} sq.ft{draft.type !== 'Plot' && ` · ${draft.beds} bedrooms · ${Number(draft.baths)>0?draft.baths+' bathrooms':'Bathrooms not specified'}`}</p><dl>{summary.map(field => <div key={field.key}><dt>{field.label}</dt><dd>{draft[field.key]}</dd></div>)}</dl>{isListingFieldEnabled(draft, 'amenities') && draft.amenities && <p><b>Amenities:</b> {splitChoices(draft.amenities).join(', ')}</p>}{isListingFieldEnabled(draft, 'furnishingItems') && draft.type !== 'Plot' && (draft.furnishing !== 'Unfurnished' || !isListingFieldEnabled(draft, 'furnishing')) && draft.furnishingItems && <p><b>Included furnishings:</b> {splitChoices(draft.furnishingItems).join(', ')}</p>}<p className="studio-review-description">{draft.description}</p><div className="studio-photo-previews">{images.map((image, index) => <a href={image} target="_blank" rel="noopener noreferrer" key={image}><img src={image} alt={`Listing photo ${index + 1}`}/><span>{index === 0 ? 'Cover' : `Photo ${index + 1}`}</span></a>)}</div></section>}
          {sections.map(section => <section className="studio-form-section" key={section}><h4>{section}</h4>{section === 'Private contact details' && <p className="studio-section-help">Saved privately with your listing. These details are not included in public pages or the listings API. Automated notifications are not configured yet.</p>}<div className="studio-field-grid">{fields.filter(field => field.section === section).map(control)}</div></section>)}
          {step === 2 && draft.type === 'Plot' && <aside className="studio-plot-calculation"><span>Plot pricing &middot; 1 gaj = 9 sq.ft</span><p>{calculation.areaGaj.toLocaleString('en-IN', { maximumFractionDigits: 2 })} gaj &times; {shownPrice.text} {shownPrice.suffix}</p><strong>{shownPrice.totalLabel}: {Number(draft.price) > 0 ? shownPrice.totalText : 'Enter a price per gaj'}</strong></aside>}
          {step === 0 && <PropertyMapPoint latitude={draft.latitude} longitude={draft.longitude} change={(latitude, longitude) => { set('latitude', latitude); set('longitude', longitude); }}/>} 
          {step === 1 && <>{Number(draft.area) > 0 && <p className="studio-conversion">Search and comparison area: {squareFeet.toLocaleString('en-IN')} sq.ft. Original measurement is retained.</p>}{choices('amenities', 'Amenities & facilities', draft.type === 'Plot' ? plotAmenityOptions : amenityOptions)}{draft.type !== 'Plot' && (draft.furnishing !== 'Unfurnished' || !isListingFieldEnabled(draft, 'furnishing')) && choices('furnishingItems', 'Included furnishings', furnishingOptions)}</>}
          {step === 3 && <ListingMediaUpload photos={images} brochure={draft.brochureUrl || ''} setUploading={setUploading} change={(photos, brochure) => { setDraft(previous => ({ ...previous, image: photos[0] || '', gallery: photos.slice(1).join('\n'), brochureUrl: brochure })); setErrors({}); }}/>}
        </fieldset></form>
        {Object.keys(errors).length > 0 && <div role="alert" className="studio-errors"><strong>Please check the highlighted details.</strong>{Object.entries(errors).map(([key, message]) => <p key={key}>{message}</p>)}</div>}{error && <p role="alert" className="studio-errors">{error}</p>}
      </div><footer className="studio-actions"><button type="button" disabled={busy} onClick={() => { setErrors({}); if (step > 0) setStep(step - 1); else close(); }}>{step > 0 ? 'Back' : 'Cancel'}</button><button type="submit" form="listing-studio-form" disabled={busy}>{busy ? 'Publishing...' : step === 4 ? 'Publish property' : step === 3 ? 'Review listing' : 'Continue'}<PropertyIcon name={step === 4 ? 'check' : 'arrow'}/></button></footer></div>
    </div>
  </dialog>;
}
