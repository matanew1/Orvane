// The collection. Change names, prices and text here.
export const PIECES = [
  { id: 'aperta', more: ['stone', 'aperta2'], kind: 'watch', name: 'Aperta', price: 8900, img: 'aperta',
    en: { line: 'Yellow gold, green stone dial', text: 'Two hands and no numerals, because the stone is the point. Each dial is cut from one slice of green aventurine, a quartz with a natural sparkle.', spec: [['Case', '36 mm, yellow gold'], ['Dial', 'Green aventurine'], ['Strap', 'Calf leather']], opt: ['Strap', ['Olive', 'Bordeaux']] } },
  { id: 'ovale', more: ['ovale2'], kind: 'watch', name: 'Ovale', price: 4200, img: 'ovale',
    en: { line: 'Steel, mother-of-pearl dial', text: 'A slim oval that sits flat under a cuff. The bracelet is woven, so it moves like fabric.', spec: [['Case', '24 × 38 mm, steel'], ['Dial', 'Mother-of-pearl'], ['Bracelet', 'Woven steel']], opt: ['Bracelet', ['Short', 'Long']] } },
  { id: 'polso', more: ['polso2'], kind: 'watch', name: 'Polso', price: 11500, img: 'polso', vid: 'video/polso.mp4',
    en: { line: 'Yellow gold cuff, onyx dial', text: 'A bracelet first and a watch second. The open cuff ends in a small onyx dial that only you need to notice.', spec: [['Cuff', 'Yellow gold'], ['Dial', '14 mm, black onyx'], ['Fit', 'Open, slips on sideways']], opt: ['Size', ['S', 'M', 'L']] } },
  { id: 'arco', more: ['arco2'], kind: 'jewel', name: 'Arco', price: 6400, img: 'torque',
    en: { line: 'Open collar, gold', text: 'The first piece we drew, and the shape behind all the others. It slips on from the side and rests on the collarbone.', spec: [['Metal', 'Yellow gold'], ['Inside width', '13 cm'], ['Fit', 'Open, slips on sideways']], opt: ['Size', ['S', 'M']] } },
  { id: 'goccia', more: ['goccia2', 'goccia3'], kind: 'jewel', name: 'Goccia', price: 2650, img: 'goccia', vid: 'video/goccia.mp4',
    en: { line: 'Open ring, gold and green stone', text: 'The band leaves a gap and a bead of green aventurine rests at its edge, like a drop about to fall.', spec: [['Metal', 'Yellow gold'], ['Stone', 'Green aventurine, 6 mm']], opt: ['Ring size', ['50', '52', '54', '56', '58']] } },
  { id: 'luna', more: ['luna2'], kind: 'jewel', name: 'Luna', price: 3100, img: 'luna', vid: 'video/luna.mp4',
    en: { line: 'Crescent earrings, gold', text: 'Full at the bottom and drawn out to two fine points. Hollow inside, so the size does not weigh on the ear.', spec: [['Metal', 'Yellow gold'], ['Height', '42 mm'], ['Sold as', 'A pair']], opt: ['Fitting', ['Pierced', 'Clip']] } },
  { id: 'abbraccio', more: ['abbraccio2'], kind: 'jewel', name: 'Abbraccio', price: 2900, img: 'abbraccio', vid: 'video/abbraccio.mp4',
    en: { line: 'Wide open ring, gold', text: 'Two broad ends lean towards each other and stop. The name means embrace.', spec: [['Metal', 'Yellow gold'], ['Width', '5 to 12 mm']], opt: ['Ring size', ['50', '52', '54', '56', '58']] } },
];

export const EN = { prev: 'Previous', next: 'Next', bar: ['Appointments in person or by video', 'Concept collection, prices are samples', 'Gifts under €3,000'], aOrbit: 'Goccia, a gold open ring with a green stone, turning', aRoom: 'Olive panelled room with a gold collar on a column and gifts wrapped in bordeaux and cream',
  title: 'Orlavanti', menu: 'Menu', home: 'Orlavanti, home', close: 'Close', mailP: 'Email address', aStone: 'Gold watch with a green stone dial and bordeaux strap leaning on pale stone', aTorque: 'Open gold collar leaning on bordeaux stone',
  empty: 'Nothing here yet.', total: 'Total', pay: 'Check out', remove: 'Remove', add: 'Add to bag', pick: 'Choose a size', about: 'Appointment about', prevP: 'Previous photo', nextP: 'Next photo', eDate: 'Pick a date from tomorrow on.', eName: 'Add your name.', eMail: 'This email address looks incomplete.', mm: 'mm', more: 'One more', less: 'One less', need: 'Please add a date, your name and a valid email.', needMail: 'Please enter a valid email.', demo: 'This is a preview, so nothing was sent. The form is ready to connect.', demoPay: 'This is a preview, so there is no payment yet.', open: 'Open' };
