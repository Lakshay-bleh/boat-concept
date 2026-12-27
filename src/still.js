/* reduced motion or no WebGL: the same jokes as pictures, standing still */
import a from './still/boom.webp'
import b from './still/stay.webp'
import c from './still/hmm.webp'
import d from './still/jump.webp'
import e from './still/sorry.webp'
import f from './still/ear.webp'
import g from './still/sturdy.webp'
import h from './still/loud.webp'
import i from './still/cut.webp'
import j from './still/song.webp'
const P={boom:[a,'The word BOOM. Both Os are loudspeakers'],stay:[b,'A giant glass of chai tipping off the edge of a speaker, past the word STAY in biscuit letters'],hmm:[c,'Sand on a humming metal plate, gathered into the word HMMM'],jump:[d,'A loudspeaker full of sweets and marbles throwing the word JUMP into the air'],sorry:[e,'The words NOT SORRY, the NOT dropped on top'],ear:[f,'Somebody purple. The word DOWN is coming out of the other ear'],sturdy:[g,'A page saying STURDY hanging from its last nail, letters falling off'],loud:[h,'A wall of hundreds of speakers, some pushed out to spell LOUD'],cut:[i,'A dark screen, two eyes, and the word CUTE lit in red'],song:[j,'A broom handle through the floor holding a sign: SONG NAME?']}
export default()=>{for(const k in P){const s=document.getElementById(k),q=new Image(1366,768);q.src=P[k][0];q.alt=P[k][1];if(k!='boom')q.loading='lazy';s.classList.add('pic');s.querySelector('h1,h2').after(q)}}
