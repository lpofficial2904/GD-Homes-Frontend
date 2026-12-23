export function discoveryDescription(page: {purpose?:'Buy'|'Rent'; category?:string; location?:{name:string}; inventory:unknown[]}) {
 const place=page.location ? page.location.name+', Jaipur' : 'Jaipur';
 const subject=page.category==='plots'?'residential plots':page.category==='flats'?'flats and apartments':page.category==='villas'?'villas':page.category==='houses'?'independent houses':page.category==='commercial'?'commercial property':'property';
 if(!page.inventory.length) return 'Looking for '+subject+' '+(page.purpose==='Rent'?'for rent':page.purpose==='Buy'?'for sale':'for sale or rent')+' in '+place+'? No listings are published in this collection yet. Send your requirements to GD Homes.';
 if(page.category==='plots') return 'Compare residential plots for sale in '+place+'. Review plot area, per-gaj rates and total asking prices. Explore mapped plots near you with GD Homes.';
 if(page.purpose==='Rent') return 'Find '+subject+' for rent in '+place+'. Compare monthly rent, furnishing and area. Explore mapped rental listings near you and enquire with GD Homes.';
 if(page.purpose==='Buy') return 'Buy '+subject+' in '+place+'. Compare properties for sale by asking price, area and locality. Explore mapped listings near you and arrange an enquiry with GD Homes.';
 return 'Explore '+subject+' for sale and rent in '+place+'. Compare advertised prices, areas and locations, or share your buying, selling or rental needs with GD Homes.';
}
