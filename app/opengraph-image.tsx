/* ImageResponse renders its own image tree, outside the browser. */
/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
export const alt = 'GD Homes Jaipur — Buy, Sell and Rent Property';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default async function SocialImage() {
  const logo = await readFile(join(process.cwd(), 'public/brand/gd-homes-logo.png'));
  return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', gap: 70, background: '#ffffff', padding: '65px', color: '#09254b', border: '12px solid #d8b579' }}><img alt="GD Homes" src={`data:image/png;base64,${logo.toString('base64')}`} width={360} height={314}/><div style={{ display: 'flex', flexDirection: 'column', width: 580 }}><span style={{ fontSize: 21, letterSpacing: 5, color: '#0065b3', marginBottom: 30 }}>GD HOMES · JAIPUR</span><span style={{ fontSize: 64, lineHeight: 1.1 }}>Your next address.</span><span style={{ fontSize: 46, marginTop: 12 }}>Right here in Jaipur.</span><span style={{ fontSize: 23, letterSpacing: 3, marginTop: 45, color: '#0065b3' }}>BUY · SELL · RENT · LAND</span></div></div>, size);
}
