// The red doors close behind the player. Only a valid corridor or reel
// checkpoint can skip the club, both in the preloader and at scene creation.
export function pastClub(data:unknown){
 const save=data as {cinema?:unknown;z?:unknown}|undefined
 return save?.cinema===1&&typeof save.z==='number'&&save.z>=-90.79&&save.z<=2.8
}
