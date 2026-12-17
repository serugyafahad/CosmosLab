// name, scene, span (scene unit in light years), classification, annotation, colour
const auLY=AU/9.46073e15;
const objects=[];
function add(name,kind,scale,type,note,color=[1,.8,.52],data={}){
  objects.push({name,kind,scale,type,note,color,...data});
}
add('Milky Way','disk',50000,'Barred spiral','Four schematic arms and a warm central bar. Solar circle near 8.2 kpc.');
add('Andromeda','disk',75000,'Spiral · M31','About 2.5 million light years away. Two-arm idealization.');
add('Local Group','group',2500000,'Galaxy group','Relative spiral sizes exaggerated. Dwarf positions illustrative.');
add('Virgo Cluster','cluster',6000000,'Galaxy cluster','Synthetic concentration of galaxies around the core.');
add('Cosmic web','web',1e9,'Large-scale structure','Seeded filaments. Separation follows a flat matter + Λ model.');
add('Observable universe','web',46.3e9,'Comoving horizon','Present-day radius ≈46 billion ly. Statistical slice, no light-cone reconstruction.');
add('Solar neighbourhood','field',15,'Local stars','Synthetic field within 15 ly. Stellar colours depend on temperature.');
add('Orion Nebula','cloud',12,'Emission nebula · M42','Layered ionized gas and young stars. Illustrative false colour.');
add('Pleiades','cluster',8,'Open cluster · M45','Young blue stars with reflection haze.');
add('Solar System','system',32*auLY,'Heliocentric orbits','AU distances. Symbols enlarged. Fixed ellipses and illustrative phases.');
add('Sun','star',696340/9.46073e12,'G2 V · 5772 K','Photosphere model. One solar mass.',[1,.78,.38]);
const planets=[
 ['Mercury',.387,.206,2440,[.64,.56,.49]],
 ['Venus',.723,.007,6052,[1,.73,.4]],
 ['Earth',1,.0167,6371,[.15,.46,.88]],
 ['Mars',1.524,.0934,3390,[.91,.36,.18]],
 ['Jupiter',5.203,.0489,69911,[.96,.71,.52]],
 ['Saturn',9.537,.0565,58232,[.95,.83,.57]],
 ['Uranus',19.19,.047,25362,[.48,.89,.92]],
 ['Neptune',30.07,.009,24622,[.18,.38,.96]],
 ['Ceres',2.77,.076,470,[.56,.52,.48]],
 ['Halley',17.8,.967,5.5,[.75,.85,.92]]
];
for(const [name,a,e,r,col] of planets)add(name,'body',r/9.46073e12,a===2.77?'Dwarf planet · asteroid belt':e>.9?'Comet':'Planet',r+' km mean radius (approx.) · '+a+' AU · e = '+e,col,{a,e});
add('Moon','body',1737/9.46073e12,'Natural satellite','Mean radius 1737 km. Rocky procedural surface.',[.7,.68,.64]);
add('Europa','body',1561/9.46073e12,'Jovian moon','Approximate radius 1561 km. Ice analogue.',[.95,.85,.69]);
add('Proxima Centauri','star',107000/9.46073e12,'Red dwarf','Nearby M dwarf, roughly 4.25 ly away.',[1,.27,.09]);
add('Crab Pulsar','pulse',12/9.46073e12,'Neutron star','Illustrative 12 km radius. Beams slowed for visibility.',[.45,.85,1]);
add('Sagittarius A*','kerr',0,'Supermassive black hole','Mass scale ≈4 million solar masses. Dimensionless Kerr view.');
add('Stellar black hole','kerr',0,'Compact remnant','Example scale 10 solar masses. Same dimensionless Kerr metric.');
add('Galaxy encounter','pair',50000,'Two-disk experiment','Prescribed flyby with illustrative tidal stretching. Use Laboratory to change speed.');
const findObject=name=>objects.find(o=>o.name===name);
