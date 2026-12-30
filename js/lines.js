// What people shout on the track. Add a line to any list and it joins the game.
export const LINES = {
  // walkers, as you come up behind them
  walk: ['Kaiku mia, itna jaldi?', 'Aagu ra bhai!', 'Hallu jau bhai!', 'Manchiga po!', 'Road chudu ra ne ayya!', 'Mellaga po anna!', 'Arre, dekh ke chalo mia!', 'Race aa idi, road aa?', 'Kya bhai, train chhoot rahi?', 'Side se jao bhai!'],
  // walkers, when you ring the bell
  bell: ['Hau hau, jara ruko!', 'Aagu ra bhai!', 'Vinipinchindi le anna!', 'Kitna bajate mia!', 'Jau bhai, jau!', 'Sare sare, po!'],
  // rivals, as they pass you
  rival: ['Side ivvu ra bhai!', 'Hallu aao mia, hallu!', 'Finish line daggara kaluddam!', 'Kya mia, thak gaye?', 'Chai taagi ra po!', 'Nakko bhai, tumse na hoga!'],
  auto: ['Kidhar jaana bhai?', 'Meter pe nahi aata mia!', 'Aagu ra bhai, turning undi!'],
  car: ['Dekh ke chalao bhai!', 'Side ivvu ra ayya!', 'Horn sunayi nahi deta kya?', 'Cycle aa? Ee road meeda?'], bike: ['Side side side!', 'Aagu ra bhai, naku late aindi!', 'Kya mia, race lagate?'], bus: ['Boyenpally, Boyenpally! Ekkandi ekkandi!', 'Mundhuku jarugandi!'], parked: ['Do minute bhai, bas do minute!'],
  chai: ['Ek chai peeke jao mia!', 'Garam chai, garam chai!'], bangles: ['Gaajulu, gaajulu! Chudandi akka!'], fruit: ['Taaza fruit, le lo bhai!'], corn: ['Mokka jonna! Vedi vedi!'], balloons: ['Balloon jagratha ra bhai!'],
};
// the big message after you hit someone, and its meaning
export const OUCH = [['Kaiku mia, itna jaldi?', 'Why the hurry?'], ['Road chudu ra ne ayya!', 'Watch the road!'], ['Aagu ra bhai!', 'Stop, brother!'], ['Hallu jau bhai!', 'Go slowly'], ['Manchiga po!', 'Ride properly'], ['అయ్యో!', 'Ayyo! Mind the walkers'], ['చూసి వెళ్ళండి!', 'Chusi vellandi! Look where you go']];
const left = new Map();
/** A line from the list, none twice until all have been heard. */
export function pickLine(L) { let D = left.get(L); if (!D?.length) { D = L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); left.set(L, D); } return D.pop(); }
