// Proper names on the recovered reels. Only revealed forms enter the index.
const acts:Record<string,string[][]>={
 forest:[['Vesper','Mordax','Lupus in vitro']],
 rome:[['Signifer','Testudo','Legio nulla']],
 fishing:[['Nautilus','Charybdis','Thalassa']],
 flight:[['Ignis','Speculum glaciei','Gravitas']],
 cinema:[
  ['Interdictum','Forfices','Oculus clausus'],['Pendulum','Aries','Canis horae'],
  ['Pondus','Catena','Iudicium'],['Sonus','Tentacula','Silentium'],
  ['Ramus','Vinculum','Ianua'],['Pupilla','Pelagus','Vorago'],
  ['Radius','Penumbra','Eclipsis'],['Acus','Falx','Aeternitas'],
  ['Insomnia','Lamina','Mille oculi'],['Charta','Votum ruptum','Reliquiae'],
  ['Canon','Sectio','Mensura'],['Fistula','Ala surda','Os mutum'],
  ['Nebula','Spira','Canis fumi'],['Spina','Vena','Fames'],
  ['Acies','Incisio','Rostrum'],['Ictus','Circuitus','Tachycardia'],
  ['Imago','Aura','Sol postremus']
 ],
 usher:[['Custos noctis','Lupus ferreus','Rex vacui']],
 theatre:[
  ['Cornua','Labyrinthus','Taurus caecus'],['Pluma','Tempestas','Aquila solis'],
  ['Organum','Carcer','Requiem'],['Virga','Precatio','Regina viridis'],
  ['Silva','Messis','Cervus niger'],['Venenum','Mandibula','Stella rubra'],
  ['Ferrum','Incendium','Draco alatus'],['Faglia','Marea inversa','Orizzonte zero']
 ]
}
export const recital=(key:string,index:number)=>{const [kind,id]=key.split(':');return acts[kind]?.[+id]?.[index]??''}
